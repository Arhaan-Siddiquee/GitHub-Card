```mermaid
---
config:
  theme: base
  htmlLabels: true
  flowchart:
    wrappingWidth: 960
    padding: 12
    diagramPadding: 2
  themeVariables:
    primaryColor: "#080e20"
    primaryTextColor: "#ffffff"
    primaryBorderColor: "#080e20"
    fontFamily: "Arial, sans-serif"
    fontSize: "18px"
  themeCSS: |
    .about .nodeLabel {
      display:block; position:relative; box-sizing:border-box; overflow:hidden;
      width:940px; min-height:570px; padding:32px; color:#f5f7ff; user-select:text;
      background:
        linear-gradient(90deg,#070b18f5,#070b18cb 38%,transparent 60%),
        radial-gradient(circle at 65% 24%,white 0.7px,transparent 1.4px) 0 0 / 107px 73px,
        radial-gradient(circle at 16% 72%,#b4e2ff 0.8px,transparent 1.6px) 0 0 / 157px 101px,
        radial-gradient(circle at 23% 29%,#98abefa8 0.7px,transparent 1.2px) 0 0 / 41px 67px,
        radial-gradient(circle at 87% 46%,#facbe986 0.8px,transparent 1.4px) 0 0 / 79px 39px,
        radial-gradient(ellipse at 95% 80%,#452661,transparent 37%),
        radial-gradient(ellipse at 58% 10%,#153356,transparent 39%),#050815;
    }
    .about .nodeLabel p {
      width:435px !important; max-width:435px !important; white-space:normal !important;
      line-height:1.42 !important; text-align:left !important; position:relative; z-index:1;
    }
    .about .nodeLabel p::first-line {font-size:29px; font-weight:700; letter-spacing:-0.7px;}
    .about .nodeLabel::before {
      content:''; position:absolute; top:137px; left:442px; width:542px; height:280px;
      transform:rotate(-28deg); border-radius:50%;
      background:
        radial-gradient(ellipse closest-side,#fff 1%,#fff5cf 5%,#ffcbaa 9%,#c788c590 19%,transparent 48%),
        radial-gradient(ellipse closest-side,transparent 24%,#dbaaff8f 26%,#c9bcff36 31%,transparent 36%,#7dbdff8c 41%,#827aff38 45%,transparent 57%,#689bfc70 62%,#53d9fd30 65%,transparent 76%,#a676f33b 80%,transparent 95%),
        radial-gradient(ellipse closest-side,#f4adfc 2%,#5863c8a3 29%,#264c8f88 55%,transparent 100%);
    }
    .about .nodeLabel::after {
      content:''; position:absolute; left:461px; top:153px; width:508px; height:243px;
      transform:rotate(-28deg); border-radius:50%; pointer-events:none;
      background:
        radial-gradient(circle at 10% 44%,#fff 1px,#8fd4ff 2px,transparent 4px),
        radial-gradient(circle at 33% 25%,#ebfbff 1px,#91d4ff 2px,transparent 7px),
        radial-gradient(circle at 68% 28%,#fff8ec 1px,#ffda98 2px,transparent 5px),
        radial-gradient(circle at 60% 68%,#fff 1.5px,#83baff 2px,transparent 6px),
        radial-gradient(circle at 74% 81%,white 0.8px,transparent 1.35px) 0 0 / 71px 63px,
        radial-gradient(circle at 25% 70%,#ffd3abb8 0.75px,transparent 1.15px) 0 0 / 29px 35px,
        radial-gradient(circle at 42% 17%,#b3cbffb5 0.65px,transparent 1.3px) 0 0 / 43px 23px,
        radial-gradient(ellipse at center, #fff6ed 1%,transparent 21%,#d1bbff26 27%,transparent 30%,#ffe5fb59 31%,transparent 34%,#98deff26 48%,transparent 49%);
    }
    .nodes a .nodeLabel {position:relative;}
    .nodes a .nodeLabel::before {transition:transform 180ms ease;}
    .nodes a:nth-of-type(2) .nodeLabel::after, .nodes a:nth-of-type(5) .nodeLabel::after {
      content:''; position:absolute; left:42px; top:18px; width:62px; height:14px;
      background:radial-gradient(ellipse closest-side, transparent 73%, #fcf6ed 82%, var(--tint) 92%, transparent 100%); transform:rotate(-24deg); border-radius:50%;
    }
    .nodes a:nth-of-type(3) .nodeLabel::before, .nodes a:nth-of-type(6) .nodeLabel::before {width:26px; height:26px; margin-top:5px;}
    .nodes a:hover .nodeLabel p {color:var(--tint) !important;}
    .nodes a:focus .nodeLabel p {outline:2px solid white;}
    .nodes a { cursor:pointer; }
    .nodes a .label-container { fill:transparent !important; stroke:none !important; }
    .nodes a .nodeLabel { display:block; width:150px; height:92px; padding-top:8px; box-sizing:border-box; color:white; text-decoration:none !important; text-align:center; }
    .nodes a .nodeLabel p { display:inline-block !important; padding:2px 6px; background:#060b1dcc; color:#f5f9ff !important; font-size:15px; font-weight:600; line-height:20px; border-radius:5px; text-decoration:none !important; }
    .nodes a .nodeLabel::before { content:''; display:block; margin:0 auto 6px; width:36px; height:36px; border-radius:50%; background:radial-gradient(circle at 30% 25%,white 1%,var(--tint) 30%,#141a34 74%,var(--tint) 96%); box-shadow:0 0 16px var(--tint); }
    .nodes a:hover .nodeLabel::before { transform:scale(1.16); }
    .nodes a:nth-of-type(1) { transform:translate(592px,154px); --tint:#70b7fc; }
    .nodes a:nth-of-type(2) { transform:translate(754px,111px); --tint:#b09aff; }
    .nodes a:nth-of-type(3) { transform:translate(883px,213px); --tint:#f8ce60; }
    .nodes a:nth-of-type(4) { transform:translate(863px,378px); --tint:#72f4ec; }
    .nodes a:nth-of-type(5) { transform:translate(711px,480px); --tint:#ff975d; }
    .nodes a:nth-of-type(6) { transform:translate(580px,354px); --tint:#efa5d9; }
---
flowchart LR
  bio["arhaan siddiquee<br/><br/>cs undergrad at srmist ('27), building backend systems, developer tools, and interfaces.<br/><br/>i build things across the stack, and i'll happily lose an evening to a leetcode hard.<br/><br/>lately<br/>• building something, a tool or a magic potion<br/>• poking at web3 and ML when something looks fun<br/>• looking for job I probably should<br/><br/>stack: Go, C++, TypeScript, React, Next.js, MongoDB, MySQL, Docker<br/><br/>open to SDE roles or something like that"]:::about
  p0["Enigma"]
  click p0 href "https://github.com/Arhaan-Siddiquee/Enigma" "Open Enigma" _blank
  p1["Bhu-Policy-AI"]
  click p1 href "https://github.com/Arhaan-Siddiquee/Bhu-Policy-AI" "Open Bhu-Policy-AI" _blank
  p2["10xCoders"]
  click p2 href "https://github.com/Arhaan-Siddiquee/10xCoders" "Open 10xCoders" _blank
  p3["backend_vertex"]
  click p3 href "https://github.com/Arhaan-Siddiquee/backend_vertex" "Open backend_vertex" _blank
  p4["fitflow-excercise"]
  click p4 href "https://github.com/Arhaan-Siddiquee/fitflow-excercise" "Open fitflow-excercise" _blank
  p5["ShikshaSoladuAI"]
  click p5 href "https://github.com/Arhaan-Siddiquee/ShikshaSoladuAI" "Open ShikshaSoladuAI" _blank
```

[linkedin](https://linkedin.com/in/arhaansiddiquee) · [x](https://x.com/ArhaanSiddique0) · [behance](https://www.behance.net/arhaansiddiquee) · [siddiqueearhaan@gmail.com](mailto:siddiqueearhaan@gmail.com)

---

### check out my portfolio (it's fun in full screen)

[![Open my portfolio](https://github.com/user-attachments/assets/d714848a-198e-4ff0-a7b5-6009038f406d)](https://arhaan-dev.vercel.app/)
