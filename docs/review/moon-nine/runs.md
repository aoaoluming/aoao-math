# 分镜和实装评审

通过本机 agent-test-invocation 技能的 Windows 入口，Claude Code 2.1.285，medium。技术请求 claude-opus-5-5，模型列取助手消息的实际回执，不能独立证明网关背后的权重。每行 JSON 是请求、退出状态、精确 ID、耗时和读取材料的 SHA256，正文为有效最终回执。Neon 仅读图与短说明。技术方另按需在同一批冻结目录内检索关联代码。未公开原始事件、认证或机器配置。

A 蘑菇、风筝、吊床，B 雾窗、影戏、纸船，C 对印、彩泥、月亮花。1 为首评，2 和 3 分别使用两次实改和触摸验证后的新材料。每批另开独立技术会话，批内续原会话。A 体验复用设计会话，B、C 按批隔离。

|轮次|实际回执|会话 ID|秒|题面和材料|
|---|---|---|---:|---|
|[neon-pick](neon-pick.md)|gemini-4-neon|`89a8d16b-5712-4164-a4c9-632077ffda90`|67.444|[题面](neon-pick.txt) · [元数据](neon-pick.json)|
|[neon-design](neon-design.md)|gemini-4-neon|`89a8d16b-5712-4164-a4c9-632077ffda90`|39.442|[题面](neon-design.txt) · [元数据](neon-design.json)|
|[neon-a1](neon-a1.md)|gemini-4-neon|`89a8d16b-5712-4164-a4c9-632077ffda90`|53.907|[题面](neon-a1.txt) · [元数据](neon-a1.json)|
|[tech-a1](tech-a1.md)|claude-opus-5-5-jibao|`0b08a676-6240-4942-a2e8-d6a3ab4f66c2`|57.371|[题面](tech-a1.txt) · [元数据](tech-a1.json)|
|[neon-a2](neon-a2.md)|gemini-4-neon|`89a8d16b-5712-4164-a4c9-632077ffda90`|53.114|[题面](neon-a2.txt) · [元数据](neon-a2.json)|
|[tech-a2](tech-a2.md)|claude-opus-5-5-jibao|`0b08a676-6240-4942-a2e8-d6a3ab4f66c2`|54.087|[题面](tech-a2.txt) · [元数据](tech-a2.json)|
|[neon-a3](neon-a3.md)|gemini-4-neon|`89a8d16b-5712-4164-a4c9-632077ffda90`|24.892|[题面](neon-a3.txt) · [元数据](neon-a3.json)|
|[tech-a3](tech-a3.md)|claude-opus-5-5-jibao|`0b08a676-6240-4942-a2e8-d6a3ab4f66c2`|24.579|[题面](tech-a3.txt) · [元数据](tech-a3.json)|
|[tech-b1](tech-b1.md)|claude-opus-5-5-jibao|`1e0deaa9-5851-4e66-b0b7-c33713bf928e`|90.277|[题面](tech-b1.txt) · [元数据](tech-b1.json)|
|[neon-b1](neon-b1.md)|gemini-4-neon|`a5d38a9c-3f0b-4112-9d7d-12146c8c956a`|59.97|[题面](neon-b1.txt) · [元数据](neon-b1.json)|
|[neon-b2](neon-b2.md)|gemini-4-neon|`a5d38a9c-3f0b-4112-9d7d-12146c8c956a`|51.104|[题面](neon-b2.txt) · [元数据](neon-b2.json)|
|[tech-b2](tech-b2.md)|claude-opus-5-5-jibao|`1e0deaa9-5851-4e66-b0b7-c33713bf928e`|56.054|[题面](tech-b2.txt) · [元数据](tech-b2.json)|
|[neon-b3](neon-b3.md)|gemini-4-neon|`a5d38a9c-3f0b-4112-9d7d-12146c8c956a`|32.941|[题面](neon-b3.txt) · [元数据](neon-b3.json)|
|[tech-b3](tech-b3.md)|claude-opus-5-5-jibao|`1e0deaa9-5851-4e66-b0b7-c33713bf928e`|39.971|[题面](tech-b3.txt) · [元数据](tech-b3.json)|
|[neon-c1](neon-c1.md)|gemini-4-neon|`7a7e8de3-64a6-4dba-9a25-8b7b01682c11`|64.939|[题面](neon-c1.txt) · [元数据](neon-c1.json)|
|[tech-c1](tech-c1.md)|claude-opus-5-5-jibao|`25aafca5-aebd-4917-9605-1d68f47363fe`|372.358|[题面](tech-c1.txt) · [元数据](tech-c1.json)|
|[neon-c2](neon-c2.md)|gemini-4-neon|`7a7e8de3-64a6-4dba-9a25-8b7b01682c11`|56.898|[题面](neon-c2.txt) · [元数据](neon-c2.json)|
|[tech-c2t](tech-c2t.md)|claude-opus-5-5-jibao|`25aafca5-aebd-4917-9605-1d68f47363fe`|100.782|[题面](tech-c2t.txt) · [元数据](tech-c2t.json)|
|[neon-c3](neon-c3.md)|gemini-4-neon|`7a7e8de3-64a6-4dba-9a25-8b7b01682c11`|25.882|[题面](neon-c3.txt) · [元数据](neon-c3.json)|
|[tech-c3](tech-c3.md)|claude-opus-5-5-jibao|`25aafca5-aebd-4917-9605-1d68f47363fe`|34.573|[题面](tech-c3.txt) · [元数据](tech-c3.json)|
