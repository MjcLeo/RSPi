import test from "node:test";
import assert from "node:assert/strict";
import { ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, readdir, rm, writeFile, mkdir, realpath } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { withRequestedRegions } from "../intake.mjs";
import sceneWeb, { parsePrompt } from "../web.mjs";

test("ordered file references are scoped to inputs", () => {
  assert.deepEqual(parsePrompt('看看\n"inputs/a 1.png" "inputs/b.png"').files, ["inputs/a 1.png", "inputs/b.png"]);
  for (const line of ['"inputs/../x"', '"inputs/a" "inputs/a"', '"C:/x"', '"inputs/b" extra', '"inputs/a\\nb"'])
    assert.equal(parsePrompt("问题\n" + line), undefined);
});

test("RGB binding and region counting isolate the host environment", async t => {
  const root = await realpath(await mkdtemp(join(tmpdir(), "scene-env-")));
  const old = process.env.RSPI_SCENE_HOST;
  const marker = process.env.SCENE_TEST_API_KEY;
  t.after(async () => {
    if (old === undefined) delete process.env.RSPI_SCENE_HOST;
    else process.env.RSPI_SCENE_HOST = old;
    if (marker === undefined) delete process.env.SCENE_TEST_API_KEY;
    else process.env.SCENE_TEST_API_KEY = marker;
    await rm(root, {recursive:true, force:true});
  });
  const host = { project:root, privateRoot:root, python:process.execPath,
    router:fileURLToPath(new URL("../", import.meta.url)), source:join(root,"source"), weights:join(root,"weights") };
  process.env.RSPI_SCENE_HOST = join(root,"host.json");
  process.env.SCENE_TEST_API_KEY = "inert-test-value";
  await writeFile(process.env.RSPI_SCENE_HOST, JSON.stringify(host));
  await mkdir(join(root,"inputs"));
  for (const name of ["a.png","b.png"]) await writeFile(join(root,"inputs",name), name);

  // Capture Node's actual child environments without requiring Python or model weights.
  const launches = [];
  t.mock.method(ChildProcess.prototype, "spawn", ({envPairs}) => {
    launches.push(envPairs);
    throw Error("stop before launching the test executable");
  });
  const hooks = {};
  sceneWeb({on:(event,fn) => { hooks[event] = fn; }});
  const prompt = '统计变化区域数量\n"inputs/a.png" "inputs/b.png"';
  hooks.input({source:"rpc",text:prompt});
  await hooks.before_agent_start({messageType:"user",prompt,systemPrompt:""}, {
    mode:"rpc", cwd:root, sessionManager:{getSessionId:()=>"test"}, ui:{confirm:async()=>true,notify:()=>{}}
  });
  await withRequestedRegions(host, "统计变化区域数量",
    {status:"verified",task_id:"T03",profile:"rgb",metrics:{valid_pixels:65536,candidate_pixels:12}},
    [{files:{mask_label:{path:"mask.png"}}}]);
  assert.equal(launches.length, 2);
  for (const pairs of launches) {
    assert.ok(!pairs.some(p => /^(RSPI_SCENE_HOST|SCENE_TEST_API_KEY)=/i.test(p)));
    assert.ok(pairs.includes("PYTHONNOUSERSITE=1"));
    assert.ok(pairs.includes("PYTHONIOENCODING=utf-8"));
    assert.ok(pairs.includes("PYTHONDONTWRITEBYTECODE=1"));
  }
  assert.ok(launches[0].includes("SCENE_SOURCE_ROOT=" + host.source));
  assert.ok(launches[0].includes("RSPI_MCP_WEIGHTS_DIR=" + host.weights));
  assert.ok(!launches[1].some(p => /^(SCENE_SOURCE_ROOT|RSPI_MCP_WEIGHTS_DIR)=/.test(p)));
});

test("approved manifests are snapshotted, scoped and disconnected", async t => {
  const root = await realpath(await mkdtemp(join(tmpdir(), "scene-web-")));
  const old = process.env.RSPI_SCENE_HOST;
  t.after(async () => {
    if (old === undefined) delete process.env.RSPI_SCENE_HOST;
    else process.env.RSPI_SCENE_HOST = old;
    await rm(root, { recursive: true });
  });
  const project = join(root, "project"), inputs = join(project, "inputs"), privateRoot = join(root, "private");
  await mkdir(inputs, {recursive:true});
  await mkdir(privateRoot);
  const sha = s => createHash("sha256").update(s).digest("hex");
  const file = join(inputs, "data.json");
  await writeFile(file, "{}");
  const approved = JSON.stringify({targets:[{inputs:{manifest:{path:file, sha256:sha("{}")}}}]});
  const path = join(root, "config.json");
  await writeFile(path, approved);
  process.env.RSPI_SCENE_HOST = join(root, "host.json");
  await writeFile(process.env.RSPI_SCENE_HOST, JSON.stringify({project, privateRoot, router:root, approved:[{path,sha256:sha(approved)}]}));
  const hooks = {};
  let current, config;
  sceneWeb({on:(event, fn)=>{hooks[event]=fn;},registerMcpServer:(name,c)=>{current=name;config=c;},
    unregisterMcpServer:name=>{assert.equal(name,current);current=undefined;},
    getActiveTools:()=>["mcp__"+current+"__route"]});
  const prompt = '分析变化\n"inputs/data.json"';
  async function start(accept) {
    hooks.input({source:"rpc",text:prompt});
    return hooks.before_agent_start({messageType:"user",prompt,systemPrompt:""},{
      mode:"rpc", cwd:project, sessionManager:{getSessionId:()=>"one"}, ui:{confirm:async()=>accept, notify:()=>{}}
    });
  }
  for (const text of ["检测异构影像变化", "比较一张 SAR 影像和一张光学影像，检测地表变化", "比较 SAR 与高分辨率光学影像的变化", "运行 IRG-McS", "使用 T13"]) {
    const query = text + '\n"inputs/a.png" "inputs/b.png"';
    hooks.input({source:"rpc", text:query});
    const reply = await hooks.before_agent_start({messageType:"user",prompt:query,systemPrompt:""}, {
      mode:"rpc", cwd:project, ui:{notify:()=>{}}
    });
    assert.match(reply.systemPrompt, /暂不支持/);
    assert.equal(current, undefined);
    assert.equal(hooks.tool_call({toolName:"mcp__scene_c__start"}).block,true);
  }
  const inline = "使用Ｔ１３";
  hooks.input({source:"rpc", text:inline, images:[{}]});
  const ctx = {mode:"rpc", cwd:project, ui:{notify:()=>{}}};
  const response = await hooks.before_agent_start({messageType:"user",prompt:inline,systemPrompt:""},ctx);
  assert.match(response.systemPrompt, /暂不支持/);
  hooks.agent_end();
  const normal = "只检测两期 SAR 影像的变化，排除 T13";
  hooks.input({source:"rpc", text:normal});
  assert.equal(await hooks.before_agent_start({messageType:"user",prompt:normal},ctx), undefined);
  assert.equal(hooks.tool_call({toolName:"mcp__scene_c__start"}), undefined);
  await start(false);
  assert.equal(current,undefined);
  assert.deepEqual(await readdir(privateRoot),[]);
  await start(true);
  const toolName = "mcp__"+current+"__route";
  assert.match(current,/^scene_router_/);
  assert.equal(hooks.tool_call({toolName}),undefined);
  assert.equal(hooks.tool_call({toolName:"mcp__scene_router__route"}).block,true);
  const data = JSON.parse(await readFile(config.args.at(-3),"utf8"));
  assert.equal(data.question_sha256,sha("分析变化"));
  hooks.agent_end();
  assert.equal(hooks.tool_call({toolName}).block,true);
  const firstConfig = config;
  await start(true);
  assert.equal(toolName, "mcp__"+current+"__route");
  assert.notEqual(firstConfig.args.at(-3),config.args.at(-3));
  hooks.agent_end();
  await writeFile(file,"modified");
  await start(true);
  assert.equal(current,undefined);
});

test("an authorized upload survives provider retries and closes tools on the final receipt", async t => {
  const root = await realpath(await mkdtemp(join(tmpdir(), "scene-turn-")));
  const old = process.env.RSPI_SCENE_HOST;
  t.after(async () => {
    if (old === undefined) delete process.env.RSPI_SCENE_HOST;
    else process.env.RSPI_SCENE_HOST = old;
    await rm(root, { recursive:true, force:true });
  });
  const file = join(root, "host.json");
  process.env.RSPI_SCENE_HOST = file;
  await writeFile(file, JSON.stringify({ project:root, router:root, deployment:join(root,"deployment.json") }));
  await writeFile(join(root,"intake.mjs"), [
    "export async function intake() {",
    "  return { task:'T03', priority:'balanced', entry:{},",
    "    async finish(summary) { return {summary}; } };",
    "}",
  ].join("\n"));
  const hooks = {};
  const ctx = { mode:"rpc", cwd:root, sessionManager:{ getSessionId:()=>"test" } };
  let active, closed = 0;
  sceneWeb({
    on:(name,fn) => { hooks[name] = fn; },
    registerMcpServer:name => { active = name; },
    unregisterMcpServer:name => { assert.equal(name,active); closed++; active = undefined; },
    getActiveTools:() => active ? ["mcp__"+active+"__route"] : [],
  });
  const start = prompt => {
    hooks.input({ source:"rpc", text:prompt });
    return hooks.before_agent_start({ messageType:"user", prompt, systemPrompt:"" },ctx);
  };
  const prompt = '检测混合地物变化\n"inputs/a.png" "inputs/b.png"';
  const instructions = (await start(prompt)).systemPrompt;
  assert.match(instructions,/停止工具调用/);
  // All eligible spectral tasks are described together, independent of the bound task.
  assert.match(instructions,/耕地[^。]+T06[^。]+混合地物[^。]+T03/);
  assert.match(instructions,/光谱向量变化[^。]+T15/);
  assert.match(instructions,/收敛信息也不改变监测对象/);
  assert.match(instructions,/T14[^。]+多光谱城市变化/);
  assert.doesNotMatch(instructions,/task_id[=:]|已选任务|本轮任务编号/);
  const prefix = "mcp__"+active+"__";
  const request = { tools:["bash",prefix+"route","mcp__scene_router_old__route"].map(
    name => ({ type:"function", "function":{ name } })), tool_choice:"auto", parallel_tool_calls:true };
  const outbound = () => hooks.before_provider_request({ payload:request });
  assert.deepEqual(outbound().tools, [request.tools[1]]);
  assert.equal(hooks.tool_call({ toolName:"bash" }).block,true);
  await hooks.agent_end();
  assert.equal(closed,0);
  assert.equal(hooks.tool_call({ toolName:prefix+"route" }),undefined);
  const summary = { status:"verified", metrics:{ candidate_pixels:5 }, files:[] };
  const terminal = await hooks.tool_result({ toolName:prefix+"run_legacy", structuredContent:{ structuredContent:summary } });
  assert.deepEqual(terminal.details,summary);
  assert.equal(closed,1);
  assert.deepEqual(outbound(),{});
  assert.equal(request.tools.length,3);
  assert.equal(hooks.tool_call({ toolName:prefix+"review" }).block,true);
  assert.equal(hooks.tool_call({ toolName:"bash" }).block,true);
  await hooks.agent_settled();
  assert.equal(closed,1);
  await start(prompt);
  await hooks.agent_settled({ aborted:true });
  assert.equal(closed,2);
  await start("普通对话");
  assert.equal(outbound(),undefined);
  assert.equal(hooks.tool_call({ toolName:"read" }),undefined);
});
