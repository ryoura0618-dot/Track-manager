const $ = (id) => document.getElementById(id);

function getData(key) {
try {
return JSON.parse(localStorage.getItem(key)) || [];
} catch {
return [];
}
}

function saveData(key, data) {
localStorage.setItem(key, JSON.stringify(data));
}

// ページ切り替え
function openPage(pageId) {
document.querySelectorAll(".page").forEach(page => {
page.classList.remove("active");
});

$(pageId).classList.add("active");

if (pageId === "meetPage") displayMeetRecords();
if (pageId === "practicePage") displayPractices();
if (pageId === "analysisPage") displayAnalysis();
if (pageId === "profilePage") displayProfile();
}

document.querySelectorAll("[data-page]").forEach(button => {
button.addEventListener("click", () => {
openPage(button.dataset.page);
});
});

// 自己ベスト
function displayPB() {
const pb = JSON.parse(localStorage.getItem("personalBest")) || {};

$("pb100").textContent = pb.m100 ? pb.m100 + " 秒" : "未登録";
$("pb200").textContent = pb.m200 ? pb.m200 + " 秒" : "未登録";
}

$("editPB").addEventListener("click", () => {
const pb = JSON.parse(localStorage.getItem("personalBest")) || {};

const m100 = prompt("100mの自己ベスト（秒）", pb.m100 || "");
if (m100 === null) return;

const m200 = prompt("200mの自己ベスト（秒）", pb.m200 || "");
if (m200 === null) return;

const value100 = Number(m100);
const value200 = Number(m200);

if (!Number.isFinite(value100) || value100 <= 0 ||
!Number.isFinite(value200) || value200 <= 0) {
alert("正しい記録を入力してください。");
return;
}

localStorage.setItem("personalBest", JSON.stringify({
m100: value100.toFixed(2),
m200: value200.toFixed(2)
}));

displayPB();
alert("自己ベストを保存しました！");
});

// 大会記録
$("meetForm").addEventListener("submit", event => {
event.preventDefault();

const records = getData("meetRecords");

records.push({
id: Date.now(),
name: $("meetName").value.trim(),
date: $("meetDate").value,
event: $("meetEvent").value,
time: Number($("meetTime").value).toFixed(2),
wind: $("meetWind").value.trim() || "未入力",
rank: $("meetRank").value.trim() || "未入力"
});

saveData("meetRecords", records);
$("meetForm").reset();
displayMeetRecords();

alert("大会記録を保存しました！");
});

function displayMeetRecords() {
const list = $("meetList");
list.replaceChildren();

const records = getData("meetRecords").sort((a, b) =>
b.date.localeCompare(a.date)
);

if (records.length === 0) {
list.textContent = "まだ大会記録がありません。";
return;
}

records.forEach(record => {
const card = document.createElement("div");
card.className = "record-card";

const date = document.createElement("p");
date.className = "record-date";
date.textContent = record.date + " ｜ " + record.name;

const eventName = document.createElement("h3");
eventName.textContent = record.event;

const time = document.createElement("div");
time.className = "record-time";
time.textContent = record.time + " 秒";

const detail = document.createElement("p");
detail.textContent = "風速：" + record.wind + " ｜ 順位：" + record.rank;

const deleteButton = document.createElement("button");
deleteButton.className = "delete-button";
deleteButton.textContent = "削除";

deleteButton.addEventListener("click", () => {
if (!confirm("この大会記録を削除しますか？")) return;

saveData("meetRecords",
getData("meetRecords").filter(item => item.id !== record.id)
);

displayMeetRecords();
});

card.append(date, eventName, time, detail, deleteButton);
list.appendChild(card);
});
}

// 練習メニュー
$("practiceForm").addEventListener("submit", event => {
event.preventDefault();

const practices = getData("practices");

practices.push({
id: Date.now(),
date: $("practiceDate").value,
text: $("practiceText").value.trim()
});

saveData("practices", practices);
$("practiceForm").reset();
displayPractices();

alert("練習メニューを保存しました！");
});

function displayPractices() {
const list = $("practiceList");
list.replaceChildren();

getData("practices").slice().reverse().forEach(practice => {
const card = document.createElement("div");
card.className = "practice-card";

const date = document.createElement("p");
date.className = "record-date";
date.textContent = practice.date;

const content = document.createElement("p");
content.textContent = practice.text;

const deleteButton = document.createElement("button");
deleteButton.className = "delete-button";
deleteButton.textContent = "削除";

deleteButton.addEventListener("click", () => {
if (!confirm("削除しますか？")) return;

saveData("practices",
getData("practices").filter(item => item.id !== practice.id)
);

displayPractices();
});

card.append(date, content, deleteButton);
list.appendChild(card);
});

if (getData("practices").length === 0) {
list.textContent = "練習履歴はまだありません。";
}
}

// 記録分析
function displayAnalysis() {
const pb = JSON.parse(localStorage.getItem("personalBest")) || {};
const meets = getData("meetRecords");

$("analysis100").textContent = pb.m100 ? pb.m100 + " 秒" : "未登録";
$("analysis200").textContent = pb.m200 ? pb.m200 + " 秒" : "未登録";
$("meetCount").textContent = meets.length + " 大会";
}

// プロフィール
$("profileForm").addEventListener("submit", event => {
event.preventDefault();

const profile = {
name: $("athleteName").value.trim(),
team: $("athleteTeam").value.trim(),
event: $("athleteEvent").value.trim()
};

localStorage.setItem("athleteProfile", JSON.stringify(profile));
displayProfile();

alert("プロフィールを保存しました！");
});

function displayProfile() {
const profile = JSON.parse(localStorage.getItem("athleteProfile")) || {};

$("athleteName").value = profile.name || "";
$("athleteTeam").value = profile.team || "";
$("athleteEvent").value = profile.event || "";

$("profileDisplay").textContent =
profile.name ? "登録者：" + profile.name : "プロフィール未登録";
}

// 起動時
displayPB();
displayProfile();
if ("serviceWorker" in navigator) {
window.addEventListener("load", () => {
navigator.serviceWorker.register("./sw.js");
});
}