import { readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const message = args.filter((a) => a !== "--check").join(" ").trim();

function dshHome() {
  return process.env.DSH_HOME || path.join(os.homedir(), ".dsh");
}

function readSecret(file, key) {
  const line = file.split(/\r?\n/).find((l) => l.trimStart().startsWith(key + ":"));
  if (!line) return "";
  let value = line.slice(line.indexOf(":") + 1).trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  return value;
}

async function main() {
  const home = dshHome();
  const configPath = path.join(home, "integrations", "dsh-qq", "config.json");
  const credentialsPath = path.join(home, ".credentials.yaml");
  const config = JSON.parse(await readFile(configPath, "utf8"));
  const bot = (config.bots || []).find((b) => b.ownerUserOpenid) || (config.bots || [])[0];
  if (!bot?.appId || !bot?.ownerUserOpenid) throw new Error("QQ 机器人配置缺少 appId 或 ownerUserOpenid");
  const credentials = await readFile(credentialsPath, "utf8");
  const key = bot.secretRef || `DSH_QQBOT_APP_SECRET_${String(bot.appId).toUpperCase()}`;
  const secret = process.env[key] || readSecret(credentials, key);
  if (!secret) throw new Error("找不到 QQ 机器人密钥: " + key);

  if (checkOnly) {
    console.log(JSON.stringify({ ok: true, appId: bot.appId, hasOwner: true, hasSecret: true }));
    return;
  }
  if (!message) throw new Error("用法: node notify-qq.mjs <消息> 或 --check");

  const tokenRes = await fetch("https://bots.qq.com/app/getAppAccessToken", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appId: String(bot.appId), clientSecret: secret }),
    signal: AbortSignal.timeout(20000),
  });
  const tokenJson = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error(`获取 QQ access token 失败: HTTP ${tokenRes.status} ${tokenJson.message || tokenJson.code || ""}`);
  }

  const sendRes = await fetch(`https://api.sgroup.qq.com/v2/users/${bot.ownerUserOpenid}/messages`, {
    method: "POST",
    headers: {
      "Authorization": `QQBot ${tokenJson.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content: message, msg_type: 0 }),
    signal: AbortSignal.timeout(20000),
  });
  const sendJson = await sendRes.json().catch(() => ({}));
  if (!sendRes.ok) {
    throw new Error(`发送 QQ 消息失败: HTTP ${sendRes.status} ${sendJson.message || sendJson.code || ""}`);
  }
  console.log(JSON.stringify({ ok: true, id: sendJson.id || null, length: message.length }));
}

main().catch((err) => {
  console.error(err.message || String(err));
  process.exit(1);
});
