const reveals = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  reveals.forEach((item) => observer.observe(item));
} else {
  reveals.forEach((item) => item.classList.add("visible"));
}

const messageForm = document.querySelector("#messageForm");
const messageName = document.querySelector("#messageName");
const messageText = document.querySelector("#messageText");
const messageList = document.querySelector("#messageList");
const messageCount = document.querySelector("#messageCount");
const clearMessages = document.querySelector("#clearMessages");
const messageIdentity = document.querySelector("#messageIdentity");
const messageNameField = document.querySelector("#messageNameField");
const storageKey = "natsume-message-board";
const authUsersKey = "natsume-auth-users";
const authSessionKey = "natsume-auth-session";
const authTabs = document.querySelectorAll("[data-auth-tab]");
const authPanels = document.querySelectorAll("[data-auth-panel]");
const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");
const authFeedback = document.querySelector("#authFeedback");
const authSession = document.querySelector("#authSession");
const sessionName = document.querySelector("#sessionName");
const sessionEmail = document.querySelector("#sessionEmail");
const logoutButton = document.querySelector("#logoutButton");
const qqLogin = document.querySelector("#qqLogin");
const authControls = document.querySelector("#authControls");
const authLoggedIntro = document.querySelector("#authLoggedIntro");
const authPanel = document.querySelector(".auth-panel");
const authInputs = document.querySelectorAll(".auth-form input");
const passwordToggles = document.querySelectorAll("[data-password-toggle]");
const xiaoheiCharacter = document.querySelector("#xiaoheiCharacter");

function getMessages() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
  }
}

function saveMessages(messages) {
  localStorage.setItem(storageKey, JSON.stringify(messages));
}

function getAuthSession() {
  try {
    return JSON.parse(localStorage.getItem(authSessionKey));
  } catch {
    return null;
  }
}

function syncMessageIdentity() {
  if (!messageForm || !messageName || !messageNameField || !messageIdentity) return;

  const session = getAuthSession();
  if (!session) {
    messageIdentity.hidden = true;
    messageNameField.hidden = false;
    messageName.required = true;
    return;
  }

  messageName.value = session.name;
  messageName.required = false;
  messageNameField.hidden = true;
  messageIdentity.hidden = false;
  messageIdentity.innerHTML = `以 <strong>${session.name}</strong> 的名字留言。`;
}

function renderMessages() {
  if (!messageList || !messageCount) return;

  const messages = getMessages();
  messageList.innerHTML = "";
  messageCount.textContent = `${messages.length} 条`;

  if (messages.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "还没有留言。可以写下你最喜欢的角色，或者哪一个妖怪故事最打动你。";
    messageList.appendChild(empty);
    return;
  }

  messages.forEach((message) => {
    const item = document.createElement("article");
    item.className = "message-item";

    const meta = document.createElement("div");
    meta.className = "message-meta";

    const name = document.createElement("strong");
    name.textContent = message.name;

    const time = document.createElement("span");
    time.textContent = message.time;

    const text = document.createElement("p");
    text.textContent = message.text;

    meta.append(name, time);
    item.append(meta, text);
    messageList.appendChild(item);
  });
}

if (messageForm) {
  renderMessages();
  syncMessageIdentity();

  messageForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const session = getAuthSession();
    const name = session ? session.name : messageName.value.trim();
    const text = messageText.value.trim();
    if (!name || !text) return;

    const messages = getMessages();
    messages.unshift({
      name,
      text,
      time: new Date().toLocaleString("zh-CN", {
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      })
    });

    saveMessages(messages.slice(0, 30));
    messageText.value = "";
    if (!session) messageName.value = "";
    syncMessageIdentity();
    renderMessages();
  });
}

if (clearMessages) {
  clearMessages.addEventListener("click", () => {
    saveMessages([]);
    renderMessages();
  });
}

function getAuthUsers() {
  try {
    return JSON.parse(localStorage.getItem(authUsersKey)) || [];
  } catch {
    return [];
  }
}

function saveAuthUsers(users) {
  localStorage.setItem(authUsersKey, JSON.stringify(users));
}

function setAuthFeedback(text, type = "") {
  if (!authFeedback) return;
  authFeedback.textContent = text;
  authFeedback.className = `auth-feedback ${type}`.trim();
}

function setAuthPose(pose) {
  document.body.classList.remove("auth-email-focus", "auth-password-focus", "auth-peek", "auth-error", "auth-done");
  if (pose) document.body.classList.add(pose);
}

function setPasswordPose(input) {
  if (!input || input.type !== "text") {
    setAuthPose("auth-password-focus");
    return;
  }
  setAuthPose("auth-peek");
}

function saveAuthSession(user) {
  localStorage.setItem(authSessionKey, JSON.stringify({
    name: user.name,
    email: user.email
  }));
  renderAuthSession();
}

function renderAuthSession() {
  if (!authSession || !sessionName || !sessionEmail) return;

  const session = getAuthSession();
  authSession.hidden = !session;
  if (authControls) authControls.hidden = Boolean(session);
  if (authLoggedIntro) authLoggedIntro.hidden = !session;
  if (authPanel) authPanel.classList.toggle("logged-in", Boolean(session));

  if (!session) {
    if (authControls) authControls.hidden = false;
    setAuthPose("");
    return;
  }
  setAuthPose("auth-done");
  sessionName.textContent = session.name;
  sessionEmail.textContent = session.email;
}

authInputs.forEach((input) => {
  input.addEventListener("focus", () => {
    if (input.id.toLowerCase().includes("password")) {
      setPasswordPose(input);
      return;
    }
    setAuthPose("auth-email-focus");
  });

  input.addEventListener("blur", () => {
    window.setTimeout(() => {
      if (!document.activeElement.closest(".auth-form") && !getAuthSession()) {
        setAuthPose("");
      }
    }, 60);
  });
});

passwordToggles.forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.querySelector(`#${button.dataset.passwordToggle}`);
    if (!input) return;

    input.type = input.type === "password" ? "text" : "password";
    button.textContent = input.type === "password" ? "看" : "藏";
    input.focus();
    setPasswordPose(input);
  });
});

document.addEventListener("mousemove", (event) => {
  if (!xiaoheiCharacter || document.body.classList.contains("auth-password-focus")) return;

  const rect = xiaoheiCharacter.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const lookX = Math.max(-8, Math.min(8, (event.clientX - centerX) / 32));
  const lookY = Math.max(-7, Math.min(7, (event.clientY - centerY) / 38));
  xiaoheiCharacter.style.setProperty("--look-x", `${lookX}px`);
  xiaoheiCharacter.style.setProperty("--look-y", `${lookY}px`);
});

authTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.authTab;
    authTabs.forEach((item) => item.classList.toggle("active", item === tab));
    authPanels.forEach((panel) => panel.classList.toggle("hidden", panel.dataset.authPanel !== target));
    setAuthFeedback("");
  });
});

if (registerForm) {
  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.querySelector("#registerName").value.trim();
    const email = document.querySelector("#registerEmail").value.trim().toLowerCase();
    const password = document.querySelector("#registerPassword").value;
    const users = getAuthUsers();

    if (password.length < 6) {
      setAuthFeedback("密码至少需要 6 位。", "error");
      setAuthPose("auth-error");
      return;
    }

    if (users.some((user) => user.email === email)) {
      setAuthFeedback("这个邮箱已经注册过，可以直接登录。", "error");
      setAuthPose("auth-error");
      return;
    }

    const user = { name, email, password };
    users.push(user);
    saveAuthUsers(users);
    saveAuthSession(user);
    registerForm.reset();
    setAuthFeedback(`欢迎，${name}。`, "success");
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.querySelector("#loginEmail").value.trim().toLowerCase();
    const password = document.querySelector("#loginPassword").value;
    const user = getAuthUsers().find((item) => item.email === email && item.password === password);

    if (!user) {
      setAuthFeedback("邮箱或密码不对，先检查一下再试。", "error");
      setAuthPose("auth-error");
      return;
    }

    saveAuthSession(user);
    loginForm.reset();
    setAuthFeedback(`欢迎回来，${user.name}。`, "success");
  });
}

if (qqLogin) {
  qqLogin.addEventListener("click", () => {
    setAuthFeedback("QQ 登录暂未开放。");
  });
}

if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    localStorage.removeItem(authSessionKey);
    renderAuthSession();
    syncMessageIdentity();
    setAuthFeedback("已经退出登录。");
  });
}

renderAuthSession();

const detailData = {
  natsume: {
    type: "人物档案",
    name: "夏目贵志",
    image: "media/images/official-characters/natsume.png",
    intro: "故事的主角，能看见妖怪的少年，也是外婆夏目玲子留下的友人帐继承者。",
    story: "夏目从小因为能看见妖怪而被周围人误解，辗转寄住在亲戚家，逐渐养成了不轻易求助、不愿给别人添麻烦的性格。他并不是不害怕妖怪，而是比任何人都清楚，被当成异类的痛苦有多深。来到藤原家后，他第一次拥有稳定的生活，也第一次感受到“回家”不是临时停靠。继承友人帐后，许多妖怪为了取回名字或夺取友人帐而接近他。夏目没有像玲子那样用名字支配妖怪，而是选择一个个归还名字。每次归还名字，他都会看见玲子曾经与妖怪相遇的片段，也更理解孤独、约定和告别的重量。随着故事推进，夏目从隐藏一切、独自行动，慢慢变成愿意向朋友求助、愿意承认自己也需要被保护的人。",
    relation: "夏目和妖怪之间不是简单的敌对关系。他会害怕，也会受伤，但总愿意先听对方把话说完。对猫咪老师来说，夏目最初只是友人帐的持有者，后来却变成了必须守护的人。对田沼、多轨和藤原家来说，夏目不是“怪孩子”，而是一个终于可以被接纳的普通少年。夏目的温柔不是没有边界，他也会生气、会犹豫、会想逃走，但他最终总会选择面对。正是这种选择，让他和妖怪、人类朋友之间建立起真正的信任。",
    episodes: "代表故事：归还露神名字、帮助燕与恩人重逢、陪三都完成玲子迟到的约定、在藤原家逐渐学会接受亲情。",
    keywords: ["友人帐", "归还名字", "孤独", "温柔", "成长"]
  },
  nyanko: {
    type: "人物档案",
    name: "猫咪老师 / 斑",
    image: "media/images/official-characters/nyanko.png",
    intro: "外表像招财猫，真实身份是强大的妖怪“斑”。它有两种很重要的状态：平时的猫咪老师形态，以及危险时显现的斑原形。",
    story: "猫咪老师原本被封印在招财猫中，被夏目意外解开封印后，与夏目约定担任保镖。它嘴上说着等夏目死后继承友人帐，平时贪吃、爱喝酒、爱吐槽，也常常装作不在乎夏目的麻烦。可是夏目遇险时，它会恢复斑的原形，变成威严强大的白色妖怪保护他。猫咪老师很懂妖怪世界的规则，也知道友人帐会给夏目带来多少危险，所以它既像保镖，也像监护人。它不擅长表达关心，常把担心说成嫌弃，把保护说成交易，但行动从来比嘴更诚实。",
    relation: "它和夏目的关系从交易慢慢变成陪伴。夏目给了它热闹的人类日常，它给了夏目安全感。两人的拌嘴看似轻松，实际上是夏目不再孤身一人的证明。猫咪老师见过夏目的软弱、任性和逞强，也见证夏目一点点学会信任别人。对夏目而言，它是能看穿自己却仍然留下的存在。",
    episodes: "代表故事：解除封印后成为保镖、无数次在夏目遇险时现出斑的原形、陪夏目归还名字、在藤原家一起经历热闹日常。妖怪世界页中也单独加入了“斑原形”档案。",
    keywords: ["斑", "原形", "守护", "嘴硬", "伙伴"]
  },
  reiko: {
    type: "人物档案",
    name: "夏目玲子",
    image: "media/images/official-characters/reiko.png",
    intro: "夏目的外婆，友人帐的创造者，强大、自由，也孤独。",
    story: "玲子和夏目一样能看见妖怪。因为人类无法理解她，她常常独自行动，转而与妖怪打交道。她会和妖怪比赛，赢了之后让对方写下名字，由此形成友人帐。玲子看似洒脱任性，实际上她的很多相遇都带着孤独的影子。她强大到让妖怪敬畏，也孤独到很难和人类建立稳定关系。那些妖怪有的怀念她，有的怨她失约，有的只是一直等着她再次出现。她并不是传统意义上的完美长辈，而是一个自由、倔强、会伤人也会被记住的人。",
    relation: "夏目没有真正见过玲子，却通过归还名字一点点认识她。夏目做的事像是在替玲子补上迟到的回应：把名字还给妖怪，也把玲子曾经留下的牵绊温柔地整理好。夏目与玲子的不同在于，玲子用胜负留下名字，夏目用理解归还名字。两代人面对同样的孤独，给出了完全不同的答案。",
    episodes: "代表故事：与妖怪比赛收下名字、在露神与菱垣等记忆中出现、通过友人帐不断影响夏目的选择。",
    keywords: ["玲子", "过去", "强大", "孤独", "友人帐"]
  },
  tanuma: {
    type: "人物档案",
    name: "田沼要",
    image: "media/images/official-characters/tanuma.png",
    intro: "夏目的朋友，能模糊感知妖怪气息，是少数理解夏目处境的人类。",
    story: "田沼不能像夏目那样清晰看见妖怪，但他能感觉到异样，也知道夏目经常卷入普通人无法察觉的危险。他性格沉稳，不会强迫夏目说出所有秘密，却会在夏目不安时靠近一步。田沼身体并不总是强健，因此他更能理解“想帮忙却怕拖累别人”的心情。他不像名取那样能直接处理妖怪，也不像猫咪老师那样有强大战斗力，但他的存在让夏目第一次意识到，自己的秘密不一定只能带来疏远，也可能带来理解。",
    relation: "田沼给夏目的不是热闹的保护，而是安静的陪伴。他不把夏目当成异类，也不把妖怪事件当成刺激的冒险。正因为这种分寸感，夏目才更愿意相信他。田沼常常站在夏目身边，哪怕帮不上太多，也会用自己的方式表达担心。这种平等的朋友关系，是夏目从孤独走向日常的重要一步。",
    episodes: "代表故事：逐渐发现夏目能看见妖怪、在妖怪事件中尝试理解夏目、与多轨一起成为夏目少数可以分享秘密的朋友。",
    keywords: ["朋友", "理解", "分寸感", "陪伴", "信任"]
  },
  taki: {
    type: "人物档案",
    name: "多轨透",
    image: "media/images/official-characters/taki.png",
    intro: "夏目的朋友，因祖父留下的阵法接触妖怪世界，真诚开朗。",
    story: "多轨透原本是普通学生，因为家中留下的阵法与妖怪世界产生联系。她不能长期像夏目那样看见妖怪，但她知道夏目和猫咪老师身边发生着不普通的事。多轨性格坦率，很喜欢猫咪老师，也愿意主动靠近夏目的秘密。她经历过被妖怪盯上的危险，因此不是完全不知道恐惧的人；可她没有因为恐惧远离夏目，反而更加珍惜这份朋友关系。她的出现，让夏目的校园生活多了明亮和轻松的一面。",
    relation: "多轨对夏目的意义，是她没有把夏目的特殊当成恐惧。她用很自然的方式接纳夏目，也让夏目慢慢明白，自己的世界可以被朋友分享一部分。多轨的温柔更外放，她会直接表达喜欢和担心，也会积极参与帮助。这种明亮的主动性，正好补足夏目不擅长开口的部分。",
    episodes: "代表故事：因阵法事件接触妖怪世界、与夏目和田沼形成朋友小圈子、对猫咪老师表现出强烈喜爱。",
    keywords: ["多轨", "阵法", "开朗", "接纳", "朋友"]
  },
  natori: {
    type: "人物档案",
    name: "名取周一",
    image: "media/images/official-characters/natori.png",
    intro: "人气演员，同时也是除妖人。外表华丽，内心谨慎。",
    story: "名取周一表面是耀眼的演员，实际上出身除妖人世界。他和夏目一样能看见妖怪，因此明白这种能力会带来孤独和危险。名取做事比夏目现实，也更懂得保持距离。他常提醒夏目不要过度涉险，却又会在关键时刻帮助他。名取并不是冷酷的人，他只是比夏目更清楚除妖人世界的代价：有时候亲近妖怪会带来危险，有时候善意也会被利用。名取身边的式神也体现了他与妖怪之间并非只有冷酷利用，而是有契约、责任和默契。",
    relation: "名取像夏目的前辈。他担心夏目的温柔会伤害夏目，却也被夏目不愿轻易放弃妖怪的态度影响。两人的关系里既有保护，也有价值观的碰撞。名取让夏目看到，成熟不只是变强，也包括懂得选择距离；而夏目也让名取重新看见，理解妖怪并不一定是幼稚。",
    episodes: "代表故事：以演员身份和除妖人身份登场、与式神柊等一起行动、多次提醒并帮助夏目面对除妖人的危险。",
    keywords: ["名取", "演员", "除妖人", "前辈", "保护"]
  },
  matoba: {
    type: "人物档案",
    name: "的场静司",
    image: "media/images/official-characters/matoba.png",
    intro: "的场一门的年轻首领，冷静强势，代表除妖人世界更功利的一面。",
    story: "的场静司处理妖怪问题时重视结果、规则和力量。他不像夏目那样先考虑对方的心情，而是会判断妖怪是否有用、是否危险。作为的场一门的首领，他习惯承担家族和组织的利益，也习惯把妖怪放在可以利用或需要排除的位置。他的出现让故事中的除妖人世界变得更复杂：不是所有能看见妖怪的人都会选择理解，也有人选择控制和利用。的场并不是单纯反派，他代表的是另一个残酷但自洽的世界。",
    relation: "的场让夏目看见另一条道路。夏目并不认同他的做法，但也因此更清楚自己的温柔不是软弱，而是一种主动选择。的场对夏目有兴趣，是因为夏目拥有友人帐和特殊能力，也因为夏目的选择与除妖人常识不同。两人之间的 tension 让故事不再只有治愈，也有价值观冲突。",
    episodes: "代表故事：的场一门相关事件、与名取形成对照、试探夏目对妖怪和友人帐的态度。",
    keywords: ["的场", "除妖人", "力量", "规则", "对照"]
  },
  fujiwara: {
    type: "人物档案",
    name: "藤原塔子与藤原滋",
    image: "media/images/official-characters/fujiwara-couple.png",
    intro: "接纳夏目的寄养家庭，是夏目日常生活中最安稳的归处。",
    story: "藤原塔子温柔细腻，藤原滋沉稳可靠。他们不知道夏目所有秘密，却始终给夏目留出可以呼吸的空间。塔子会担心夏目有没有好好吃饭、有没有受伤，也会因为夏目晚归而不安；滋则用安静的方式守护这个家，很少多问，却一直在意夏目的状态。他们没有追问夏目的异常，也没有把他的沉默当成麻烦，而是用日复一日的生活让夏目慢慢安心。对经历过频繁寄住的夏目来说，这种稳定比任何告白都珍贵。",
    relation: "藤原夫妇让夏目第一次真正拥有“家”的感觉。因为他们的接纳，夏目不再只是寄人篱下的孩子，而是可以被等待、被担心、被欢迎回家的人。夏目常常害怕自己的秘密会破坏这份平静，因此更加珍惜藤原家的日常。藤原夫妇不需要看见妖怪，也已经成为夏目最重要的守护者。",
    episodes: "代表故事：夏目搬入藤原家、塔子为夏目担心和准备饭菜、滋以沉默可靠的方式接纳夏目。",
    keywords: ["藤原家", "家人", "接纳", "日常", "归处"]
  },
  nishimura: {
    type: "人物档案",
    name: "西村悟",
    image: "media/images/portraits/friends-zerochan.jpg",
    intro: "夏目的同班同学，性格开朗、外向，是夏目校园日常中非常重要的朋友。",
    story: "西村悟常常和北本一起出现，带着普通高中生的热闹和轻松。他不知道夏目能看见妖怪，却会自然地邀请夏目参加同学间的活动，拉他聊天、开玩笑，也会担心夏目是不是又一个人沉默。正因为西村不理解妖怪世界，他的存在才更像普通生活本身：不追问秘密，却把夏目当成普通朋友对待。",
    relation: "西村让夏目感受到，自己不是只能活在妖怪事件里。夏目经常因为妖怪而受伤、迟到或分心，但西村和北本的陪伴让他在学校里仍然有位置。对夏目来说，这种普通朋友关系非常珍贵。",
    episodes: "代表意义：校园日常、普通朋友、把夏目拉回热闹的人类世界。",
    keywords: ["同学", "校园", "日常", "朋友", "热闹"]
  },
  kitamoto: {
    type: "人物档案",
    name: "北本笃史",
    image: "media/images/portraits/friends-zerochan.jpg",
    intro: "夏目的同班同学，性格比西村稳重，是夏目普通校园生活的一部分。",
    story: "北本笃史经常与西村一起行动。他不像西村那样外放，却更加沉稳可靠。对夏目来说，北本代表一种不用解释太多也能相处的朋友关系。北本不知道夏目的全部秘密，但他会注意夏目的状态，也会在日常里自然地接纳夏目。",
    relation: "北本和西村一起构成夏目的人类朋友圈。夏目不需要在他们面前扮演特别的人，也不需要解释妖怪世界的危险，只要作为一个普通同学存在就可以。这份普通，正是夏目过去最缺少的东西。",
    episodes: "代表意义：稳定朋友、校园日常、夏目逐渐拥有普通生活的证明。",
    keywords: ["北本", "朋友", "稳定", "校园", "普通生活"]
  },
  sasada: {
    type: "人物档案",
    name: "笹田纯",
    image: "media/images/portraits/friends-zerochan.jpg",
    intro: "夏目的同学之一，对夏目的异常有所察觉，也让校园线多了观察者视角。",
    story: "笹田纯在作品中常常以比较敏锐的普通人视角出现。她并不真正进入妖怪世界，却会注意到夏目身边发生的不寻常事情。她的存在让夏目的校园日常不只是西村和北本的热闹，也多了一份对“夏目到底隐藏着什么”的好奇。",
    relation: "笹田不是夏目最核心的秘密共享者，却让夏目的人类关系更完整。她提醒观众：夏目不是孤立地生活在妖怪事件里，他也在普通班级、同学和校园目光中慢慢寻找自己的位置。",
    episodes: "代表意义：普通同学视角、对异常的好奇、校园关系补充。",
    keywords: ["笹田", "同学", "观察", "校园", "普通人"]
  },
  misuzu: {
    type: "妖怪档案",
    name: "三篠",
    image: "media/images/official-characters/misuzu.png",
    intro: "强大的高级妖怪，外形威严，对玲子和友人帐都有深刻印象。",
    story: "三篠是力量很强的妖怪，外形威严，气场也远比普通妖怪压迫。它知道玲子，也知道友人帐的力量，因此最初看待夏目时并不只是友好，而是带着观察、试探和审视。三篠的存在让观众感受到妖怪世界的等级感：不是所有妖怪都像中级妖怪那样吵闹亲近，也有强大到让人必须慎重面对的存在。随着故事推进，三篠逐渐看见夏目不同于玲子的选择：夏目不愿支配妖怪，而是认真面对每一个名字背后的故事。",
    relation: "三篠与夏目的关系带有考验意味。它不像猫咪老师那样日常陪伴，却代表妖怪世界对夏目的认可：夏目虽弱小，却不是可以随意轻视的人类。三篠认可的并不是夏目的力量，而是夏目明知危险仍坚持归还名字的态度。",
    episodes: "代表故事：围绕友人帐与玲子旧缘登场，在夏目面对强大妖怪时形成压迫和考验。",
    keywords: ["高级妖怪", "威严", "试探", "认可", "玲子旧识"]
  },
  hinoe: {
    type: "妖怪档案",
    name: "丙",
    image: "media/images/official-characters/hinoe.png",
    intro: "喜欢玲子的女性妖怪，豪爽、毒舌，也很重情。",
    story: "丙与玲子有旧缘，也对玲子怀有非常强烈的情感，因此最初对夏目的兴趣很大程度来自玲子。她看起来随性，常常调侃夏目和猫咪老师，也会和其他妖怪一起喝酒玩闹。丙的性格很有锋芒：喜欢就说喜欢，不满也会直接表达。可她并不是冷漠旁观者，夏目遇到麻烦时，她常会以自己的方式帮忙。丙身上有妖怪的自由、任性和成熟，也有对旧日相遇的怀念。",
    relation: "丙对夏目的态度从“玲子的后代”逐渐变成“夏目本人”。她会因为玲子而靠近夏目，却也会因为夏目自己的选择而认可他。她的帮助说明夏目不只是归还名字的人，也慢慢成为妖怪们愿意照看的对象。",
    episodes: "代表故事：作为玲子旧识登场，常参与夏目身边的妖怪事件，也和中级妖怪、三篠等形成热闹的妖怪关系网。",
    keywords: ["丙", "玲子旧识", "豪爽", "毒舌", "照看夏目"]
  },
  kokitsune: {
    type: "妖怪档案",
    name: "子狐",
    image: "media/images/official-characters/kokitsune.png",
    intro: "曾被夏目帮助的小妖怪，胆怯、认真，非常珍惜夏目。",
    story: "子狐因为弱小而容易被欺负，夏目曾帮助过它。它对夏目怀着非常纯粹的感激和憧憬，努力想靠近夏目，却又因为自己是妖怪而感到胆怯。子狐的故事不像大战，而像一封小小的感谢信：被温柔对待过，就会记很久。它想见夏目、想靠近夏目，却总带着一点不安，因为它知道人与妖怪之间并不容易长久相处。",
    relation: "夏目对子狐来说是救命恩人，也是少数愿意温柔看待它的人。子狐让夏目看见，自己不经意的善意也可能成为别人心里很重要的光。对夏目而言，子狐也像一面镜子：它胆怯却努力表达心意，就像过去那个不敢向别人伸手的自己。",
    episodes: "代表故事：被夏目帮助后一直记挂夏目，努力跨过距离去见他，是作品中非常温柔的一条支线。",
    keywords: ["子狐", "感谢", "弱小", "想见的人", "温柔"]
  },
  kappa: {
    type: "妖怪档案",
    name: "河童",
    image: "media/images/official-characters/kappa.png",
    intro: "常出现在夏目周围的小妖怪之一，让妖怪世界更有日常感。",
    story: "河童不像高级妖怪那样强大，也不像被归还名字的妖怪那样总带着沉重过去。它的存在更多体现《夏目友人帐》的日常面：妖怪不一定每次出现都意味着灾难，也可能只是生活在同一片土地上的邻居。",
    relation: "河童让夏目身边的妖怪世界不只危险，也有吵闹、滑稽和普通生活。它们让夏目逐渐习惯与妖怪共处。"
  },
  hitotsume: {
    type: "妖怪档案",
    name: "一只眼的中级妖怪",
    image: "media/images/official-characters/hitotsume.png",
    intro: "经常和牛脸中级妖怪一起出现，吵闹却有人情味。",
    story: "一只眼的中级妖怪常常和牛脸中级妖怪结伴行动，它们喜欢热闹，也常把夏目卷进麻烦里。虽然看起来不太靠谱，但在许多事件中，它们也会提供信息、帮忙带路，甚至在危险时站到夏目这一边。",
    relation: "它和夏目的关系像不请自来的熟人。夏目一开始常被它们吵得头疼，但这种吵闹也让夏目的妖怪世界多了很多烟火气。"
  },
  ushigao: {
    type: "妖怪档案",
    name: "牛脸的中级妖怪",
    image: "media/images/official-characters/ushigao.png",
    intro: "与一只眼中级妖怪搭档出现的妖怪，性格同样热闹。",
    story: "牛脸的中级妖怪经常与一只眼中级妖怪一起行动。它们不是夏目的式神，也不是严格意义上的伙伴，却常常因为友人帐、酒宴或妖怪事件和夏目产生交集。它们的存在让作品在感伤之外多了很多轻松段落。",
    relation: "它对夏目的态度从围观、起哄，逐渐变成一种熟悉的陪伴。对夏目而言，它们是妖怪世界里最接近日常朋友的一类存在。"
  },
  chobi: {
    type: "妖怪档案",
    name: "ちょび",
    image: "media/images/official-characters/chobi.png",
    intro: "外形特别、个性鲜明的妖怪，常参与夏目周围的妖怪事件。",
    story: "ちょび的形象很有辨识度，常和其他妖怪一同出现在夏目身边。它不像露神那类故事一样以悲伤为主，而是让妖怪群体显得更丰富：妖怪之间也有交往、立场、玩笑和自己的判断。",
    relation: "它与夏目的关系更像妖怪圈子里的熟面孔。夏目逐渐被这些妖怪记住，也逐渐在妖怪世界里拥有位置。"
  },
  benio: {
    type: "妖怪档案",
    name: "红峰",
    image: "media/images/official-characters/benio.png",
    intro: "女性妖怪，气质鲜明，体现妖怪世界中复杂的人情和立场。",
    story: "红峰不像低阶妖怪那样单纯，也不像中级妖怪那样吵闹。她的存在让观众看到，妖怪世界也有各自的骄傲、情绪和关系网。她并不是只为人类服务的角色，而是有自己的判断和气场。",
    relation: "她让夏目理解，妖怪不该被简单归类为善或恶。每一次相遇，都需要重新认识对方。"
  },
  madara: {
    type: "妖怪档案",
    name: "斑 / 猫咪老师的原形",
    image: "media/images/madara-true-form.jpg",
    intro: "猫咪老师真正的妖怪姿态。平时是圆滚滚的招财猫，原形则是威严强大的白色妖怪。",
    story: "斑是非常强大的高级妖怪，最初被封印在招财猫中，被夏目解开封印后以“猫咪老师”的身份留在夏目身边。它表面贪吃、懒散、嘴硬，常常把保护夏目说成交易；但在危险真正逼近时，它会恢复原形，以压倒性的力量守护夏目。这个反差正是猫咪老师最有魅力的地方：日常里像一只会吐槽的胖猫，关键时刻却是可靠的守护者。",
    relation: "斑最初看重的是友人帐，但随着相处，它越来越在意夏目本人。斑的原形让夏目在妖怪世界中拥有一层强大的保护，也让观众看见猫咪老师的守护不是玩笑。它不是单纯宠物，而是夏目跨越人类与妖怪世界时最重要的同行者。",
    episodes: "代表故事：解除封印、保护夏目、在危险时恢复原形、与夏目形成嘴硬但牢固的陪伴关系。",
    keywords: ["斑", "原形", "高级妖怪", "守护", "猫咪老师"]
  },
  hiiragi: {
    type: "式神档案",
    name: "柊",
    image: "media/images/candidates/duitang-main-yokai.jpeg",
    intro: "名取周一身边的重要式神，沉默、忠诚，也有自己的情感。",
    story: "柊原本也是拥有自我意志的妖怪，后来成为名取周一的式神。她常以面具遮面，性格冷静寡言，却不是没有情绪。柊的存在让名取这个角色更复杂：除妖人和妖怪之间不只有驱逐与利用，也可能存在契约、保护、责任和默契。",
    relation: "柊与夏目的关系并不像猫咪老师那样亲近，但她让夏目看见另一种人与妖怪的相处方式。名取对妖怪谨慎现实，柊却证明这种现实关系中仍然可能有信任。她也让夏目更理解除妖人世界并非只有冷酷。",
    episodes: "代表意义：名取式神、契约关系、除妖人与妖怪之间的复杂情感。",
    keywords: ["柊", "式神", "名取", "契约", "忠诚"]
  },
  dragon: {
    type: "妖怪档案",
    name: "二叶村的龙型妖怪",
    image: "media/images/gallery-stills/s01-ep06.jpg",
    intro: "《水底之燕》故事相关的龙型妖怪，连接着燕想再见恩人的心愿。",
    story: "在燕的故事中，夏目为了帮助燕见到曾经救过她的人类，接触到二叶村池塘中的龙型妖怪。这个故事的重点并不是打败强大的妖怪，而是借由妖怪的存在，让燕有机会短暂地站到人类面前，把积攒许久的感谢传达出去。龙型妖怪因此成为这段温柔重逢背后的关键存在。",
    relation: "龙型妖怪让夏目更接近燕的愿望，也让他理解妖怪与人类之间的距离有时并不是敌意，而是时间、形态和命运造成的隔阂。夏目愿意为燕奔走，是因为他理解“想见某个人”的心情。",
    episodes: "代表故事：第一季《水底之燕》，燕想再见救命恩人的支线。",
    keywords: ["龙型妖怪", "水底之燕", "燕", "想见的人", "重逢"]
  },
  kari: {
    type: "妖怪档案",
    name: "刈",
    image: "media/images/yokai-main.jpeg",
    intro: "小妖怪群体，聚集在一起时能形成类似龙的巨大姿态，是作品中很有想象力的妖怪。",
    story: "刈并不是单个强大妖怪，而是一群小妖怪。它们平时像细小的存在，聚集起来却可以形成龙一般的形态。这样的设定很符合《夏目友人帐》的妖怪世界：力量不一定来自巨大个体，也可能来自群体、连接和共同的意志。",
    relation: "刈让夏目见到妖怪世界更丰富的一面。对夏目来说，妖怪并不只有强弱和善恶之分，也有像刈这样难以用人类常识理解的存在。它们让妖怪世界更像一个真正生活着的世界。",
    episodes: "代表意义：群体妖怪、龙形姿态、妖怪世界的想象力。",
    keywords: ["刈", "群体妖怪", "龙形", "妖怪世界", "想象力"]
  },
  sasago: {
    type: "式神档案",
    name: "笹后与瓜姬",
    image: "media/images/candidates/duitang-main-yokai.jpeg",
    intro: "名取周一身边的式神，与柊一起构成名取和妖怪之间的契约关系。",
    story: "笹后与瓜姬是名取周一身边的重要式神。她们不像夏目身边的妖怪那样以自由相遇为主，而是通过式神契约与除妖人行动相连。她们的存在让名取的除妖人身份更具体，也让观众看到妖怪被纳入人类规则后的另一种处境。",
    relation: "夏目通过名取和式神们，看见人与妖怪之间不止有夏目式的温柔归还，也有契约、职责和风险。笹后与瓜姬补充了这个世界的另一面：不是所有妖怪关系都像朋友，但也不一定完全冷酷。",
    episodes: "代表意义：名取式神、除妖人体系、契约与信任。",
    keywords: ["笹后", "瓜姬", "式神", "名取", "契约"]
  },
  "tree-yokai": {
    type: "妖怪档案",
    name: "树上的妖怪",
    image: "media/images/gallery-stills/s03-ep04.jpg",
    intro: "第三季第四集相关妖怪。它特别动人的地方在于：很多妖怪等待玲子，而它等待的是小时候的夏目本人。",
    story: "夏目小时候因为能看见妖怪而被人误解，也很难把自己的恐惧和孤独说出口。树上的妖怪曾经在那段时间遇见夏目，它并不是玲子的旧识，也不是为了友人帐才靠近夏目。它记住的是那个能看见自己、会害怕也会抬头看向树上的孩子。多年后再相遇时，它等到的是已经长大的夏目，也等到夏目终于能露出更安心的笑容。",
    relation: "它和夏目的关系与许多妖怪不同。露神、菱垣、丙、三篠等妖怪常常把夏目看作玲子的后代，或通过夏目想起玲子；但树上的妖怪记住的是夏目自己。它让夏目意识到，自己并不只是玲子留下的友人帐继承者，他自己也曾在妖怪心里留下过痕迹。",
    episodes: "代表故事：第三季第四集相关回忆线，小时候夏目与树上的妖怪重逢。",
    keywords: ["树妖", "小时候夏目", "等待夏目", "不是玲子", "重逢"]
  },
  hishigaki: {
    type: "妖怪档案",
    name: "菱垣",
    image: "media/images/gallery-stills/s01-ep01.jpg",
    intro: "名字写在友人帐中的妖怪，故事围绕等待玲子的约定展开。",
    story: "菱垣曾与玲子相遇，并把名字交给她。它一直等待玲子再次召唤自己，却始终没有等到。等夏目出现时，这份等待已经变成漫长的寂寞。菱垣的故事让人感到难过的地方在于，它并不是单纯怨恨玲子，而是太认真地相信过一个约定。",
    relation: "夏目归还菱垣的名字，也是在替这段迟到的等待画上句号。他从菱垣身上第一次更深地感受到，友人帐里的每一个名字都不是符号，而是一段被留下的关系。"
  },
  tsuyukami: {
    type: "妖怪档案",
    name: "露神",
    image: "media/images/gallery-stills/s01-ep02.jpg",
    intro: "曾被人供奉的小神明，随着信仰消失而渐渐衰弱。",
    story: "露神曾经拥有信仰和供奉，但随着人们遗忘，它的存在变得越来越微弱。最后仍然记得它的，只剩花子婆婆。夏目帮助露神寻找名字，也见证它与最后记得自己的人一同离去。这个故事是《夏目友人帐》早期最有代表性的告别之一。",
    relation: "露神让夏目明白，被人记得本身就是一种存在证明。对夏目来说，归还名字不只是解除契约，更像是认真送别。"
  },
  tsubame: {
    type: "妖怪档案",
    name: "燕",
    image: "media/images/gallery-stills/s01-ep06.jpg",
    intro: "想再见曾经救过自己的人类的妖怪，故事温柔又短暂。",
    story: "燕曾被一个人类帮助，因此一直想再见对方一面。为了让那个人能看见自己，她需要能短暂化成人形的浴衣。夏目明知道这件事麻烦又危险，还是选择帮助她。燕的故事动人之处在于，她想要的不是长久相守，只是认真地见一面、道一声谢。",
    relation: "夏目帮助燕，是因为他理解“想见某个人”的心情。只要有想见的人，就不是孤身一人，这句话放在燕的故事里尤其贴切。"
  },
  "story-tsuyukami": {
    type: "感人故事",
    name: "露神的最后信徒",
    image: "media/images/gallery-stills/s01-ep02.jpg",
    intro: "这是《夏目友人帐》早期最有代表性的告别故事：被遗忘的小神明，和最后仍记得他的人。",
    story: "露神曾经被人供奉，也曾拥有自己的信徒。可是随着时间过去，人们渐渐不再记得他，他的身体也随着信仰消失而越来越小。最后还记得露神的，是花子婆婆。她并不轰轰烈烈地拯救露神，只是一直记得、一直相信。夏目在归还名字的过程中见证了这份安静的牵挂，也见证了露神与最后信徒一同离去的时刻。",
    relation: "这个故事动人的地方，是它没有强行挽回消失。露神终究会离开，但被人记得过这件事本身，就让他的存在不再空白。夏目在这里第一次更深地理解：归还名字不是完成任务，而是认真送别一个曾经等待回应的灵魂。",
    episodes: "关键词：被记得、信仰、告别、温柔的消失。",
    keywords: ["露神", "花子婆婆", "被记得", "告别", "归还名字"]
  },
  "story-tsubame": {
    type: "感人故事",
    name: "燕想见的人",
    image: "media/images/gallery-stills/s01-ep06.jpg",
    intro: "燕的愿望很小：不是永远在一起，只是想让曾经救过自己的人再看见自己一次。",
    story: "燕曾被一个人类温柔地帮助过，因此一直想再见对方一面。可是作为妖怪，她无法自然地站到人类面前。为了完成这场短暂的重逢，她需要能化成人形的浴衣。夏目明知道这件事并不轻松，也知道人与妖怪之间的相见常常短暂，却还是选择帮她。最后燕终于奔向想见的人，把积攒许久的感谢传达出去。",
    relation: "燕的故事把“想见你”写得非常轻，也非常重。她不贪心，不要求改变命运，只希望自己的心意不要永远停在没说出口的地方。夏目被这个愿望打动，是因为他也懂得想见某个人、却害怕无法靠近的心情。",
    episodes: "关键词：想见的人、感谢、短暂重逢、化成人形的浴衣。",
    keywords: ["燕", "想见你", "感谢", "短暂", "重逢"]
  },
  "story-reiko-names": {
    type: "感人故事",
    name: "玲子留下的名字",
    image: "media/images/gallery-stills/s01-ep01.jpg",
    intro: "友人帐里的名字不是名单，而是玲子曾经遇见过谁、被谁记住过的证明。",
    story: "玲子会和妖怪比赛，赢了之后让对方写下名字。表面看起来，她像是任性地收集契约；可当夏目一次次归还名字时，才发现这些名字背后都有具体的相遇。有人怀念玲子，有人怨她没有赴约，有人只是一直等着再被叫到。友人帐因此不只是危险的力量，也是玲子孤独人生留下的回声。",
    relation: "夏目没有真正见过玲子，却通过每一个名字逐渐理解她。玲子用胜负留下名字，夏目用归还回应名字。这个差异让夏目越来越清楚：他不必重复外婆的孤独，他可以用自己的方式和妖怪、人类建立联系。",
    episodes: "关键词：玲子的过去、友人帐、等待、旧约定。",
    keywords: ["玲子", "友人帐", "名字", "过去", "等待"]
  },
  "story-kokitsune": {
    type: "感人故事",
    name: "子狐想见夏目",
    image: "media/images/gallery-stills/s01-ep07.jpg",
    intro: "子狐的故事像一封小小的感谢信：被温柔对待过，就会记很久很久。",
    story: "子狐因为弱小而容易被欺负，夏目曾经帮助过它。对夏目来说，那可能只是一次出于善意的伸手；对子狐来说，却像在孤单的世界里看见了一束光。它想再见夏目，想确认那份温柔不是梦，也想把自己的心意传达出去。它胆怯、笨拙，却非常认真。",
    relation: "子狐让夏目看见，自己的温柔会在别人心里留下痕迹。夏目过去常觉得自己只会带来麻烦，但子狐的靠近告诉他：有人因为他的存在变得更勇敢。这个故事也让“只要有想见的人，就不是孤身一人”变得很具体。",
    episodes: "关键词：子狐、感谢、想见夏目、弱小却勇敢。",
    keywords: ["子狐", "感谢", "想见的人", "勇气", "温柔"]
  },
  "story-reiko-yokai": {
    type: "感人故事",
    name: "玲子的妖怪旧识",
    image: "media/images/yokai-hinoe-kappa.jpg",
    intro: "丙、三篠和中级妖怪们让玲子不再只是传闻，而变成一个曾被怀念的人。",
    story: "夏目通过妖怪们的回忆认识玲子。丙喜欢玲子，三篠记得玲子的强大，中级妖怪们则让玲子的过去带上一点热闹和任性。每个妖怪口中的玲子都不完全一样：她强大、自由、孤独，也会失约、会让别人等待。正是这些不完美的回忆，让玲子变得真实。",
    relation: "这些旧识让夏目更接近外婆，也更理解友人帐的重量。它不是一件凭空出现的遗物，而是玲子曾经和妖怪世界相遇、冲突、玩闹、留下遗憾的证明。夏目归还名字时，也是在替过去补上一些迟来的回应。",
    episodes: "关键词：丙、三篠、玲子旧识、怀念与遗憾。",
    keywords: ["丙", "三篠", "玲子旧识", "回忆", "遗憾"]
  },
  "story-fujiwara-home": {
    type: "感人故事",
    name: "藤原家的晚饭",
    image: "media/images/official-characters/fujiwara-couple.png",
    intro: "《夏目友人帐》最温柔的地方之一，是它把“有人等你回家”写得非常珍贵。",
    story: "夏目过去辗转寄住，常常害怕自己给别人添麻烦。来到藤原家后，他拥有了稳定的饭桌、被等待的夜晚和会担心他的家人。塔子和滋并不知道所有妖怪事件，却始终给夏目留出空间。很多时候，夏目在外面经历了危险、孤独和告别，回到家时听见一句普通的关心，就足以让他重新站稳。",
    relation: "藤原家的故事动人，是因为它没有奇迹般解决夏目的全部痛苦，却一点点让他相信自己可以留下。对夏目来说，家不是宏大的誓言，而是晚饭、灯光、等待和一句“欢迎回来”。",
    episodes: "关键词：藤原家、归处、晚饭、欢迎回来。",
    keywords: ["藤原家", "晚饭", "归处", "家人", "欢迎回来"]
  },
  "story-tree-yokai": {
    type: "感人故事",
    name: "只有树妖等的是夏目",
    image: "media/images/gallery-stills/s03-ep04.jpg",
    intro: "这是很适合单独收藏的一段：全剧很多妖怪等的是玲子，而树上的妖怪等的是小时候的夏目。",
    story: "小时候的夏目总是因为能看见别人看不见的东西而被误解。他害怕妖怪，也害怕向人类解释，因为解释只会让自己更像异类。树上的妖怪出现在那段孤独的时间里，它记住了夏目，也记住了这个孩子曾经看见过自己。它的等待不是为了名字，不是为了友人帐，也不是为了玲子的约定，而是为了那个小时候的夏目。",
    relation: "这段故事最动人的地方，是它把夏目从“玲子的外孙”中拉出来。很多妖怪看见夏目时，会先想起玲子；但树妖等待的是夏目本人。它让夏目知道：即使在小时候那些难熬的日子里，也并不是完全没有谁记得他。曾经有一个妖怪，在树上记住了他，等他长大，等他再次抬头。",
    episodes: "关键词：小时候夏目、树妖、等待、被记住、自己的旧缘。",
    keywords: ["树妖", "小时候", "等待夏目", "被记住", "重逢"]
  },
  nishimura: {
    type: "人物档案",
    name: "西村悟",
    image: "media/images/web-research/nishimura.jpg",
    intro: "夏目的同班同学，性格外向、反应直接，是把夏目拉回普通校园日常的重要朋友之一。",
    story: "西村悟经常和北本笃史一起出现。他不是能看见妖怪的人，也不了解友人帐的危险，但正因为如此，他带给夏目的东西非常珍贵：一种不用解释秘密、也不用证明自己正常的普通友情。西村会自然地邀请夏目参加同学间的活动，拉他聊天、开玩笑、吐槽，也会在夏目突然沉默或身体不舒服时露出担心。过去的夏目常常因为看见别人看不见的东西而被误解，所以他习惯和人保持距离；西村的热闹正好像一只手，把他从孤立的位置拉到班级中间。这个角色看似只是日常线的轻松担当，其实承担了一个很重要的作用：让夏目拥有普通高中生本该拥有的午休、放学路、玩笑和朋友。",
    relation: "西村不知道夏目的全部秘密，却没有因此成为无关紧要的人。恰恰相反，他让夏目明白，自己不必只活在妖怪事件和友人帐责任里。对夏目来说，能被同学自然地叫住、被朋友记挂、被拉去参加普通活动，是过去很少拥有的幸福。西村的友情没有超自然力量，却非常有重量：他代表夏目终于可以靠近的人类世界。",
    episodes: "代表意义：校园日常、普通朋友、热闹而直接的关心、让夏目不再总是一个人离开人群。",
    keywords: ["同学", "校园日常", "普通友情", "热闹", "人类世界"]
  },
  kitamoto: {
    type: "人物档案",
    name: "北本笃史",
    image: "media/images/web-research/kitamoto.png",
    intro: "夏目的同班同学，比西村更沉稳可靠，经常和西村一起陪在夏目身边。",
    story: "北本笃史是夏目学校生活里很安定的一部分。他和西村一样不知道妖怪世界的真相，但他对夏目的接纳不是粗枝大叶，而是一种更细的稳定感。西村负责把气氛炒热，北本则常常在旁边保持平衡；他不强迫夏目解释，也不会把夏目的异常反应立刻当成怪事。这样的相处方式对夏目非常重要，因为夏目过去最害怕的，就是自己一解释就被当成撒谎，一沉默又被当成奇怪。北本给他的不是追问，而是可以并肩走一段路的平静。",
    relation: "北本和西村一起构成夏目的人类朋友圈。他们不需要知道友人帐，也不需要亲眼看见妖怪，仍然能把夏目当作朋友对待。北本的意义在于稳定：哪怕夏目因为妖怪事件忽然离开、分神或露出不安，他依然愿意把夏目放回普通同学的位置。对夏目来说，这种普通不是浅薄，而是最难得的安全感。",
    episodes: "代表意义：稳定朋友、校园生活、人类侧的归属感、夏目逐渐拥有普通生活的证明。",
    keywords: ["北本", "稳定", "朋友", "校园", "归属"]
  },
  sasada: {
    type: "人物档案",
    name: "笹田纯",
    image: "media/images/web-research/sasada.jpg",
    intro: "夏目的同学，动画版中作为常驻角色保留下来，对夏目能看见什么始终带着敏锐的好奇。",
    story: "笹田纯和西村、北本不同，她更容易察觉夏目身边的不自然。她并不是妖怪世界的人，却在一些事件中意识到夏目似乎能感知普通人看不见的东西。笹田的存在让校园线多了一层观察视角：不是所有普通人都会完全忽视异常，也不是所有靠近秘密的人都会立刻伤害夏目。她有好奇心，有时也会追问，但她并不是恶意窥探，而是想弄明白夏目到底背负着什么。动画把她留在班级关系里，也让夏目的日常不只由男性同学构成，而是更像一个真实的班级。",
    relation: "笹田让夏目面对另一种难题：不是敌意，而是来自朋友的好奇。夏目害怕秘密暴露会让别人远离自己，也害怕把别人卷入危险；笹田的靠近提醒他，人类朋友并不一定脆弱到完全不能接触真相。她和夏目之间的距离感很微妙，既不完全进入妖怪世界，也不只是背景同学。",
    episodes: "代表意义：学校视角、对秘密的直觉、普通人靠近妖怪世界边缘时的好奇与温柔。",
    keywords: ["笹田", "同学", "好奇", "秘密", "校园"]
  },
  madara: {
    type: "妖怪档案",
    name: "斑 / 猫咪老师真身",
    image: "media/images/web-research/madara-form.png",
    intro: "斑是猫咪老师真正的姿态，强大、威严、拥有很高等级的妖力；招财猫只是被封印后的日常外形。",
    story: "斑最初被封在招财猫里，因夏目意外打破封印而重获自由。它一开始和夏目的关系更像交易：它保护夏目，等夏目死后继承友人帐。可是随着一次次同行，这种关系早就不再只是契约。斑懂得妖怪世界的危险，知道友人帐会引来怎样的觊觎，也知道夏目那种过分替别人着想的性格会把自己推向危险。平时它用猫咪老师的样子吃东西、喝酒、耍赖、吐槽，显得又懒又毒舌；危急时刻，它恢复斑的真身，作为巨大的白色妖怪挡在夏目前面。猫咪老师的可爱和斑的威严不是两个角色，而是同一个存在的两面。",
    relation: "斑和夏目从互相试探走到彼此依赖。它嘴上总说友人帐才重要，却一次次在夏目遇险时先保护人，再考虑账本。夏目给了斑一个不像妖怪契约的日常：藤原家的饭、放学路、同伴的玩闹、被人叫作猫咪老师的名字。斑则给了夏目安全感，让他即使面对强大的妖怪也不再完全孤身。它不是单纯的宠物，也不是单纯的保镖，而是夏目最亲近、最别扭、也最可靠的同行者。",
    episodes: "代表故事：解除封印、保护夏目归还名字、在危险时恢复真身、陪夏目在藤原家过普通日常。",
    keywords: ["斑", "猫咪老师", "真身", "守护", "契约变陪伴"]
  },
  hiiragi: {
    type: "妖怪档案",
    name: "柊",
    image: "media/images/web-research/hiiragi.jpg",
    intro: "柊是名取周一身边的重要式神，戴着独眼面具，沉默、忠诚，也有自己的情感和判断。",
    story: "柊初登场时并不是单纯站在名取身边的式神。她曾被束缚在痛苦的状态里，和除妖人的关系也带着强烈的契约意味。夏目介入她的事件后，柊并没有被写成被拯救后就消失的妖怪，而是继续留在名取身边，成为他行动中不可缺少的伙伴。她冷静、少言，常常比名取更直接地观察局面；她理解除妖人的危险，也理解妖怪被人类规则束缚后的处境。柊的魅力在于，她既属于名取的式神体系，又并不只是工具。",
    relation: "柊和夏目的关系不像子狐或燕那样亲近，却很能体现夏目对妖怪的态度。夏目没有把她看成除妖人的道具，而是看见她作为妖怪本身的感受。柊也因此对夏目保有某种认可：这个少年和名取不同，他总是先把妖怪当成可以理解的对象，而不是任务。通过柊，夏目也更清楚地看到名取所处世界的复杂性。",
    episodes: "代表故事：被束缚的式神事件、成为名取的重要伙伴、在除妖人与妖怪之间呈现契约和信任。",
    keywords: ["柊", "名取", "式神", "面具", "契约"]
  },
  sasago: {
    type: "式神档案",
    name: "笹后与瓜姬",
    image: "media/images/web-research/sasago.jpg",
    intro: "名取身边的式神，和柊一起补足除妖人体系中妖怪与人类之间的契约关系。",
    story: "笹后与瓜姬常和名取行动。她们的存在让名取不只是一个会使用术法的人，而是一个真正处在除妖人体系中的角色：身边有式神、有命令、有协作，也有彼此之间长期形成的默契。和夏目身边那些自由来去的妖怪相比，式神的处境更复杂。她们不是简单的朋友，也不是毫无感情的工具，而是在契约中行动、在行动中累积信任的存在。",
    relation: "夏目通过名取和式神们，看见了另一种人妖关系。它不像归还名字那样温柔，也不像玲子和妖怪的旧约那样任性，而是更接近责任、规则和风险并存的合作。笹后与瓜姬让网站的妖怪世界不只停留在感人故事，也能呈现除妖人这一侧的结构。",
    episodes: "代表意义：名取式神、除妖人体系、契约关系、妖怪与人类合作的另一种形态。",
    keywords: ["笹后", "瓜姬", "式神", "名取", "契约"]
  },
  kirinoha: {
    type: "妖怪档案",
    name: "桐叶",
    image: "media/images/web-research/tree-of-promise.jpg",
    intro: "第二季《约束之树》相关妖怪，在树上等待玲子五十年，是玲子旧约定中非常动人的一段。",
    story: "桐叶与玲子曾经做下约定：五十年后再见。对玲子来说，那也许是一句带着她性格的约定；对桐叶来说，却是足以认真等待半个世纪的承诺。时间流逝，人类的寿命和妖怪的寿命差距变得残酷，玲子已经不可能赴约，等待却仍然停在树上。夏目遇见桐叶时，面对的不只是一个妖怪的名字，而是一段被时间遗留下来的约定。这个故事非常能体现《夏目友人帐》的温柔和疼痛：妖怪并不总是要伤害人，它们也会认真记住一句话，也会因为被放在心上而等待很久。",
    relation: "桐叶等的是玲子，所以它和夏目的关系首先建立在玲子的旧缘上。夏目替玲子接住这份迟到的回应，让桐叶明白约定并没有被轻易丢弃。它也与小时候夏目遇见的树妖形成对照：很多妖怪等待玲子、怀念玲子，而那位树上的妖怪等的是夏目本人。把这两个故事放在一起，能更清楚地看见夏目从玲子的后代逐渐成为他自己的过程。",
    episodes: "代表故事：第二季第 5 集《约束之树》，关键词是五十年的等待、玲子的约定、夏目替过去送达回应。",
    keywords: ["桐叶", "约束之树", "等待玲子", "五十年", "约定"]
  },
  "tree-yokai": {
    type: "妖怪档案",
    name: "小时候夏目遇见的树妖",
    image: "media/images/web-research/young-days.png",
    intro: "第三季《幼き日々に》相关妖怪。它最特别的地方，是它等待和记住的不是玲子，而是小时候的夏目本人。",
    story: "小时候的夏目因为能看见妖怪，总是被大人和同龄人误解。他害怕妖怪，也害怕说出真相后再次被否定，所以常常把孤独吞回去。树上的妖怪在那段时间遇见了他。她并不是为了友人帐而靠近夏目，也不是把夏目当作玲子的替身，而是记住了那个能看见自己、却不知道该怎样活在世界里的孩子。多年后夏目长大，再次与她相遇时，这段旧缘像从童年深处伸出来的一封信：原来在自己最孤单的时候，也曾经有谁在树上记得自己。",
    relation: "这个故事之所以打动人，是因为它把夏目从“玲子的外孙”这个身份里单独拎了出来。很多妖怪看见夏目，首先想到玲子；但树妖等待的是夏目本人。她证明夏目自己的温柔和存在也曾留下痕迹。对夏目来说，这不是完成任务，而是和童年的自己和解：那些觉得没有人相信、没有人看见自己的日子，并不是真的空无一物。",
    episodes: "代表故事：第三季第 4 集《幼き日々に》。适合放在网站重点故事区，因为它直接回应“只要有想见的人，就不是孤身一人”。",
    keywords: ["树妖", "小时候夏目", "等待夏目", "不是玲子", "被记住"]
  },
  hishigaki: {
    type: "妖怪档案",
    name: "菱垣",
    image: "media/images/gallery-stills/s01-ep01.jpg",
    intro: "友人帐早期出现的妖怪之一，名字写在友人帐中，故事围绕等待玲子与归还名字展开。",
    story: "菱垣曾经与玲子相遇，并把名字交给她。它等待玲子再次呼唤自己，却始终没有等到。夏目出现时，它面对的是一个和玲子相似、却又不是玲子的人。菱垣的故事让观众很早就明白，友人帐不是单纯的妖怪名单，每个名字背后都有一次相遇、一次输赢、一次期待或遗憾。它的孤独不是夸张的悲剧，而是长时间没有回应之后沉淀下来的寂寞。",
    relation: "夏目归还菱垣的名字，也是在替这段迟到的等待画上句号。他第一次更明确地感到，归还名字不是机械地解除契约，而是认真面对一个妖怪曾经相信过的约定。菱垣让夏目开始理解玲子留下的东西并不只有危险，也有被记住的重量。",
    episodes: "代表意义：友人帐开端、等待玲子、归还名字、夏目理解名字背后的关系。",
    keywords: ["菱垣", "友人帐", "等待玲子", "归还名字", "开端"]
  },
  tsuyukami: {
    type: "妖怪档案",
    name: "露神",
    image: "media/images/gallery-stills/s01-ep02.jpg",
    intro: "曾被人供奉的小神明，随着信仰消失而逐渐衰弱，是全作早期最催泪的告别之一。",
    story: "露神曾经拥有信徒和供奉，但随着时代变化，人们慢慢不再记得它。它的身形越来越小，存在也越来越微弱。最后仍然记得露神的人，只剩花子婆婆。露神并没有怨恨所有遗忘它的人，也没有强行索取信仰，而是安静地接受自己逐渐消失的命运。夏目帮它寻找名字，也见证它与最后记得自己的人一同离去。这一集让《夏目友人帐》的主题变得非常清楚：被记得，是一种温柔而沉重的存在证明。",
    relation: "露神让夏目理解，归还名字有时候不是为了让故事继续，而是为了好好告别。夏目不是拯救了露神的消失，而是认真陪它走完最后一段路。对一直害怕被遗忘的夏目来说，露神和花子婆婆的关系也像一个答案：只要曾经被谁真心记住，存在就不算完全落空。",
    episodes: "代表故事：第一季第 2 集《露神之祠》，关键词是信仰、遗忘、最后的信徒和温柔告别。",
    keywords: ["露神", "花子婆婆", "被记得", "告别", "归还名字"]
  },
  tsubame: {
    type: "妖怪档案",
    name: "燕",
    image: "media/images/web-research/tsubame-episode.jpg",
    intro: "想再见曾经救过自己的人类一面的妖怪，故事短暂却非常温柔。",
    story: "燕曾经被一个人类救过，因此一直想再见对方一次。她想要的不是永远留在人类身边，也不是改变自己的命运，只是希望那个人能够看见自己，听见一声迟到的感谢。为了达成这个愿望，她需要能短暂化成人形的浴衣。夏目明知道这件事麻烦又危险，却还是选择帮她，因为他懂得“想见某个人”的心情有多重。燕奔向恩人的那一刻，是《夏目友人帐》里非常典型的温柔：短暂、克制，却足够让一段心意抵达。",
    relation: "燕和夏目的关系建立在共情上。夏目并不是因为友人帐任务才帮她，而是被她那份单纯的心愿打动。燕让夏目看见，妖怪也会把人类的一点善意记很久；夏目也通过帮助燕，确认自己的温柔能够把遗憾变成相见。那句“只要有想见的人，就不是孤身一人”放在燕的故事里特别贴切。",
    episodes: "代表故事：第一季第 6 集《水底之燕》，关键词是想见的人、感谢、化成人形、短暂重逢。",
    keywords: ["燕", "想见的人", "感谢", "重逢", "水底之燕"]
  },
  dragon: {
    type: "妖怪档案",
    name: "龙型妖怪",
    image: "media/images/gallery-stills/s01-ep06.jpg",
    intro: "与《水底之燕》相关的妖怪意象，用来补足那一集里池塘、妖怪和燕的相遇背景。",
    story: "《水底之燕》不只是燕想见恩人的故事，也有水边妖怪世界的氛围。龙型妖怪的存在让这个故事不只停留在人类重逢，而是把池塘、妖怪、传闻和仪式感连在一起。夏目在这里看见的，是一个普通人完全看不见的层次：对人类来说只是风景的地方，对妖怪来说可能是居所、通道或约定发生的场域。",
    relation: "龙型妖怪让夏目意识到，妖怪世界并不只是一个个来找他的个体，而是有自己的生态和秩序。燕的愿望很小，妖怪世界却很大；夏目正是在这样广阔的世界里，仍然选择认真回应每一个具体的心愿。",
    episodes: "代表意义：水底之燕的妖怪氛围、池塘中的异界感、夏目对妖怪世界广度的认识。",
    keywords: ["龙型妖怪", "水底之燕", "池塘", "妖怪世界", "氛围"]
  },
  kari: {
    type: "妖怪档案",
    name: "刈",
    image: "media/images/yokai-main.jpeg",
    intro: "一群小妖怪聚集后可形成龙一样的巨大姿态，体现妖怪世界里群体与形态变化的想象力。",
    story: "刈并不是单个强大的妖怪，而是一群小妖怪。它们单独出现时可能并不显眼，但聚集起来却能形成龙一般的姿态。这类设定让《夏目友人帐》的妖怪世界更丰富：力量不一定只来自巨大的个体，也可能来自群体、连接和共同意志。它们让妖怪世界显得更像一个真正有生态的世界，而不是只为夏目的故事服务的背景。",
    relation: "对夏目来说，刈代表妖怪世界难以用人类常识理解的一面。夏目习惯认真看待每一个妖怪，无论对方是强大的三筱、可爱的子狐，还是一群能够组合成巨大姿态的小妖怪。这种平等的注视，也是他区别于很多除妖人的地方。",
    episodes: "代表意义：群体妖怪、龙形姿态、妖怪世界的生态感和想象力。",
    keywords: ["刈", "群体妖怪", "龙形", "妖怪生态", "想象力"]
  },
  "story-tree-yokai": {
    type: "感人故事",
    name: "只有树妖等的是夏目",
    image: "media/images/web-research/young-days.png",
    intro: "这段故事值得单独收藏：很多妖怪等待玲子、怀念玲子，而树上的妖怪等待的是小时候的夏目本人。",
    story: "小时候的夏目总是因为能看见妖怪而被误解。他向大人求助时，常常得到的不是相信，而是责备、害怕或疏远。于是他越来越习惯把话吞下去，越来越习惯一个人逃开。树上的妖怪就在这样的童年里遇见他。她没有把夏目当成玲子的替身，也不是为了友人帐而来；她记住的只是那个能看见自己、却不知道该如何被世界接纳的孩子。多年以后再次相遇，夏目终于意识到，自己小时候并不是完全没有被谁看见。哪怕那个人不是人类，哪怕那份记忆来自树上，也足以让过去的孤独松动一点。",
    relation: "这段故事动人的地方，是它把夏目本人的存在放到中心。桐叶等玲子，露神等最后的信徒，燕等救过自己的人，而这位树妖等的是夏目。她像是在告诉夏目：你不是只继承玲子的人，你自己也曾经留下过关系。对一直害怕自己只是麻烦、只是异类的夏目来说，被这样记住，是非常温柔的救赎。",
    episodes: "关键词：第三季第 4 集、小时候夏目、树上的妖怪、等待夏目本人、被记住的童年。",
    keywords: ["只等夏目", "小时候", "树妖", "被记住", "想见的人"]
  }
};

function renderDetail() {
  const detailView = document.querySelector("#detailView");
  if (!detailView) return;

  const id = new URLSearchParams(window.location.search).get("id") || "natsume";
  const detail = detailData[id] || detailData.natsume;
  const isStory = detail.type === "感人故事";
  document.title = `夏目友人帐 | ${detail.name}`;

  detailView.innerHTML = `
    <div class="detail-hero">
      <img src="${detail.image}" alt="${detail.name}">
      <div class="detail-copy">
        <p class="eyebrow">${detail.type}</p>
        <h1>${detail.name}</h1>
        <p>${detail.intro}</p>
        ${detail.type === "妖怪档案" && detail.image.includes("yokai-main") ? "<p class=\"image-note\">这张图用于呈现妖怪世界的群像氛围。</p>" : ""}
        <h2>${isStory ? "故事展开" : "经历简介"}</h2>
        <p>${detail.story}</p>
        <h2>${isStory ? "为什么动人" : "和夏目的关系"}</h2>
        <p>${detail.relation}</p>
        ${detail.episodes ? `<h2>代表故事</h2><p>${detail.episodes}</p>` : ""}
        ${detail.keywords ? `<h2>关键词</h2><div class="keyword-row">${detail.keywords.map((keyword) => `<span>${keyword}</span>`).join("")}</div>` : ""}
        <ul>
          <li><a href="index2.html">返回人物页</a></li>
          <li><a href="index4.html">返回妖怪世界</a></li>
        </ul>
      </div>
    </div>
  `;
}

renderDetail();

const seasonData = {
  1: {
    number: "第一季",
    title: "夏目友人帐",
    year: "2008",
    image: "media/images/season-covers/season-01.jpg",
    watchUrl: "https://www.bilibili.com/bangumi/play/ss1660",
    watchLabel: "去 B 站播放第一季",
    meta: "全13话 · 日常 / 治愈 / 奇幻",
    intro: "第一季是整部作品的入口：夏目贵志继承外婆玲子留下的友人帐，遇见被封印在招财猫中的斑，也就是后来吵吵闹闹陪在他身边的猫咪老师。它建立了作品最重要的规则：友人帐里的名字代表契约，而夏目选择把名字还给妖怪。",
    focus: "这一季的气质最像“第一次走进森林”。观众会跟着夏目认识妖怪世界，理解他为什么害怕被别人发现秘密，也会看到他如何从被动逃避，慢慢变成愿意倾听妖怪故事的人。露神、菱垣、燕等故事让“被记得”“想见某个人”“等待一场回应”成为作品的核心情绪。",
    highlights: ["夏目继承友人帐", "猫咪老师成为保镖", "露神与最后的信徒", "燕想见恩人的故事"]
  },
  2: {
    number: "第二季",
    title: "续 夏目友人帐",
    year: "2009",
    image: "media/images/season-covers/season-02.jpg",
    watchUrl: "https://www.bilibili.com/bangumi/play/ss1661",
    watchLabel: "去 B 站播放第二季",
    meta: "全13话 · 朋友 / 妖怪旧缘 / 日常",
    intro: "第二季延续归还名字的主线，但更明显地把夏目从“一个人面对妖怪”推向“开始有人愿意理解他”。田沼、多轨等人类朋友的存在感增强，夏目不再只是隐瞒和独自忍耐，他开始尝试把自己的世界分给值得信任的人一点点。",
    focus: "这一季温柔中带着更清晰的成长感。妖怪故事依然有告别、有遗憾，但夏目的身边开始出现真正的朋友，这让作品不只讲“孤独”，也讲“孤独如何被小心翼翼地接住”。猫咪老师和夏目的相处也更日常，像吵闹的家人一样。",
    highlights: ["田沼与多轨更靠近夏目的秘密", "人类日常和妖怪事件交织", "夏目学会不把所有事都藏起来", "猫咪老师的陪伴感加强"]
  },
  3: {
    number: "第三季",
    title: "夏目友人帐 参",
    year: "2011",
    image: "media/images/season-covers/season-03.jpg",
    watchUrl: "https://www.bilibili.com/bangumi/play/ss1662",
    watchLabel: "去 B 站播放第三季",
    meta: "全13话 · 玲子旧事 / 成长 / 牵绊",
    intro: "第三季更深入地触碰玲子的过去。夏目每次归还名字，都像是在读一封外婆没有寄出的信。他开始明白，玲子的强大并不等于不孤独，而友人帐也不只是危险物品，它保存着许多曾经发生过的相遇。",
    focus: "这一季的重点是“理解过去”。夏目和玲子有相同能力，却走出不同道路：玲子用胜负留下名字，夏目用归还回应名字。随着妖怪旧识不断出现，夏目对外婆的想象也越来越立体，不再只是传闻中的强大怪人，而是一个曾经被记住、也曾留下遗憾的人。",
    highlights: ["玲子的旧缘被更多揭开", "夏目更理解友人帐的重量", "妖怪对玲子的怀念与怨念并存", "夏目确认自己的选择"]
  },
  4: {
    number: "第四季",
    title: "夏目友人帐 肆",
    year: "2012",
    image: "media/images/season-covers/season-04.jpg",
    watchUrl: "https://www.bilibili.com/bangumi/play/ss1663",
    watchLabel: "去 B 站播放第四季",
    meta: "全13话 · 藤原家 / 守护 / 秘密",
    intro: "第四季把“家”的主题推到更前面。藤原夫妇对夏目的接纳变得更加重要，夏目也越来越害怕自己的秘密会伤害这个来之不易的归处。妖怪事件仍在发生，但故事的重心常常回到：夏目到底能不能安心留在这里。",
    focus: "这一季的动人之处在于，夏目不是突然变得勇敢，而是慢慢承认自己想留下。他会担心、会隐瞒、会因为珍惜而更加小心。藤原家的饭桌、放学后的朋友、猫咪老师的吵闹，都让他明白普通生活不是轻飘飘的背景，而是值得守护的幸福。",
    highlights: ["藤原家的亲情更突出", "夏目对“归处”的珍惜", "妖怪事件与人类家庭情感交错", "夏目开始更主动地保护现在"]
  },
  5: {
    number: "第五季",
    title: "夏目友人帐 伍",
    year: "2016",
    image: "media/images/season-covers/season-05.jpg",
    watchUrl: "https://www.bilibili.com/bangumi/play/ss5550",
    watchLabel: "去 B 站播放第五季",
    meta: "全11话 · 除妖人 / 旧缘 / 更深的牵绊",
    intro: "第五季的叙事更成熟，也更像把前几季积累下来的关系轻轻展开。夏目已经不再是刚接触妖怪世界的少年，他身边有朋友、有藤原家、有猫咪老师，也有名取、的场等代表除妖人世界的人。",
    focus: "这一季更强调“牵绊不是只有温柔，也有选择和代价”。名取的现实、的场的强势、妖怪旧缘的复杂，让夏目必须思考自己到底要怎样使用力量、怎样面对不同立场。与此同时，日常小故事依然保留治愈感，让作品不会失去最初的柔软。",
    highlights: ["名取与除妖人世界更重要", "妖怪旧缘更加细腻", "夏目的人际关系趋于稳定", "温柔与现实之间的碰撞"]
  },
  6: {
    number: "第六季",
    title: "夏目友人帐 陆",
    year: "2017",
    image: "media/images/season-covers/season-06.jpg",
    watchUrl: "https://www.bilibili.com/bangumi/play/ss5977",
    watchLabel: "去 B 站播放第六季",
    meta: "全13话 · 日常 / 治愈 / 催泪 / 奇幻",
    intro: "第六季继续展开除妖人、人类朋友与妖怪之间的关系。夏目在经历了许多相遇后，已经更能分辨危险，也更懂得自己的温柔并不意味着必须独自承担一切。",
    focus: "这一季的看点是夏目更成熟的判断。他仍然愿意帮助妖怪，但不再只是逞强地冲上去；他仍然想守护朋友和家人，但也慢慢学会依靠猫咪老师、田沼、多轨和名取。作品把“成长”写得很安静，却能看见夏目一步步站稳。",
    highlights: ["除妖人世界继续加深", "夏目更懂得求助与判断", "猫咪老师的守护更像家人", "人与妖怪的边界更复杂"]
  },
  7: {
    number: "第七季",
    title: "夏目友人帐 漆",
    year: "2024",
    image: "media/images/season-covers/season-07.jpg",
    watchUrl: "https://www.bilibili.com/bangumi/play/ss48811",
    watchLabel: "去 B 站播放第七季",
    meta: "全13话 · 新篇章 / 重逢 / 温柔日常",
    intro: "第七季是久别重逢后的新篇章。它没有把《夏目友人帐》变成激烈的大事件，而是继续保留作品最珍贵的节奏：遇见某个妖怪，听见某段心事，归还或回应一份迟来的名字。",
    focus: "这一季适合已经喜欢上这些角色后慢慢看。因为夏目和猫咪老师的关系、夏目与朋友和藤原家的日常，都已经拥有很厚的情感底色。新的故事不只是“又发生了一个妖怪事件”，而是让观众再次确认：夏目身边已经不再空荡荡。",
    highlights: ["久别后的新季度", "继续归还名字与回应心意", "夏目和猫咪老师的日常感", "适合老观众回到这片温柔森林"]
  }
};

function renderSeasonDetail() {
  const seasonDetail = document.querySelector("#seasonDetail");
  if (!seasonDetail) return;

  const seasonId = new URLSearchParams(window.location.search).get("season") || "1";
  const season = seasonData[seasonId] || seasonData[1];
  document.title = `夏目友人帐 | ${season.title}`;

  seasonDetail.innerHTML = `
    <div class="season-detail-hero">
      <img src="${season.image}" alt="${season.title}">
      <div>
        <p class="eyebrow">${season.year} · ${season.number}</p>
        <h1>${season.title}</h1>
        ${season.meta ? `<p class="season-meta">${season.meta}</p>` : ""}
        <p>${season.intro}</p>
        <div class="season-actions">
          <a class="button primary" href="${season.watchUrl}" target="_blank" rel="noreferrer">${season.watchLabel}</a>
          <a class="button light" href="index3.html#seasonTimeline">返回季度时间线</a>
        </div>
      </div>
    </div>
    <div class="season-detail-grid">
      <article>
        <span>本季主题</span>
        <p>${season.focus}</p>
      </article>
      <article>
        <span>推荐看点</span>
        <ul>
          ${season.highlights.map((item) => `<li>${item}</li>`).join("")}
        </ul>
      </article>
    </div>
    <nav class="season-switcher" aria-label="切换季度">
      ${Object.entries(seasonData).map(([key, item]) => `<a class="${key === seasonId ? "active" : ""}" href="index8.html?season=${key}">${item.number}</a>`).join("")}
    </nav>
  `;
}

renderSeasonDetail();

const galleryGrid = document.querySelector("#galleryGrid");

const gallerySeasonLabels = ["第一季", "第二季", "第三季", "第四季", "第五季", "第六季", "第七季"];
const galleryEpisodeCounts = [13, 13, 13, 13, 11, 13, 13];
const galleryCaptions = [
  ["猫和友人帐", "露神之祠", "八原的怪人", "时雨和少女", "心色的车票", "水底之燕"],
  ["续篇开场", "妖怪旧缘", "日常与异界", "朋友靠近秘密", "温柔的妖怪事件", "更深的牵挂"],
  ["玲子的回声", "过去与现在", "妖怪的等待", "友人帐旧事", "夏目的选择", "森林中的相遇"],
  ["家与秘密", "不想失去的日常", "被守护的归处", "名字与约定", "夏目的现在", "归处的重量"],
  ["更深的牵绊", "除妖人的影子", "妖怪旧缘", "名取与夏目", "温柔和现实", "重要的选择"],
  ["守护重要之物", "妖怪与善良人们", "夏目的判断", "仍然温柔", "朋友与边界", "成长的夏目"],
  ["新篇章开场", "再次相遇", "温柔延续", "日常与妖怪", "重要心意", "仍有想见的人"]
];

function renderGallery() {
  if (!galleryGrid) return;

  const fragment = document.createDocumentFragment();
  gallerySeasonLabels.forEach((seasonLabel, seasonIndex) => {
    Array.from({ length: galleryEpisodeCounts[seasonIndex] }).forEach((_, episodeIndex) => {
      const caption = galleryCaptions[seasonIndex][episodeIndex] || "剧情与角色瞬间";
      const seasonNumber = String(seasonIndex + 1).padStart(2, "0");
      const episodeNumber = String(episodeIndex + 1).padStart(2, "0");
      const figure = document.createElement("figure");
      const variant = (seasonIndex + episodeIndex) % 7 === 0 ? " wide" : (seasonIndex + episodeIndex) % 5 === 0 ? " tall" : "";
      figure.className = `gallery-item${variant}`;

      const link = document.createElement("a");
      const src = `media/images/gallery-stills/s${seasonNumber}-ep${episodeNumber}.jpg`;
      link.href = src;
      link.target = "_blank";

      const image = document.createElement("img");
      image.src = src;
      image.alt = `${seasonLabel}第${episodeIndex + 1}集剧情剧照`;
      image.loading = "lazy";

      const figcaption = document.createElement("figcaption");
      figcaption.textContent = `${seasonLabel} EP${episodeNumber} · ${caption}`;

      link.appendChild(image);
      figure.append(link, figcaption);
      fragment.appendChild(figure);
    });
  });

  galleryGrid.appendChild(fragment);
}

renderGallery();
