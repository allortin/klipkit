const streamData = [
  {name:"Noxious", title:"1v3 clutch to close it out", game:"VALORANT · ranked to radiant", category:"VALORANT", platform:"Twitch", viewers:"8.2K", letter:"N", color:"purple", scene:"MATCH POINT"},
  {name:"JunoPlays", title:"One more run, one more chance", game:"Hades II · trying a new build", category:"Hades II", platform:"Twitch", viewers:"2.4K", letter:"J", color:"orange", scene:"ONE MORE RUN"},
  {name:"SoftReset", title:"Chat picked the worst loadout", game:"Apex Legends · community games", category:"Apex Legends", platform:"Kick", viewers:"1.1K", letter:"S", color:"green", scene:"SQUAD UP"},
  {name:"MiloMakes", title:"Building a tiny home on wheels", game:"Just Chatting · studio session", category:"Just Chatting", platform:"Kick", viewers:"620", letter:"M", color:"blue", scene:"LIVE BUILD"}
];

const pageNames = {dashboard:"Dashboard", watchroom:"Watchroom", editor:"Clip editor", clips:"My Clips"};
const pages = [...document.querySelectorAll(".page-view")];
const navItems = [...document.querySelectorAll(".nav-item")];
const breadcrumb = document.getElementById("breadcrumb");
const streamList = document.getElementById("streamList");
const toast = document.getElementById("toast");
let selectedStream = streamData[0];
let activePlatform = "All";
let viewHistory = ["dashboard"];
let historyPosition = 0;
let toastTimeout;
let uploadedUrl = "";
let savedClips = 3;

function goTo(page, options = {}) {
  if (!pageNames[page]) page = "dashboard";
  pages.forEach(view => view.classList.toggle("active", view.dataset.view === page));
  navItems.forEach(item => item.classList.toggle("active", item.dataset.page === page));
  breadcrumb.textContent = pageNames[page];
  if (!options.fromHistory && viewHistory[historyPosition] !== page) {
    viewHistory = viewHistory.slice(0, historyPosition + 1);
    viewHistory.push(page);
    historyPosition = viewHistory.length - 1;
  }
  window.scrollTo({top: 0, behavior: "smooth"});
}

function notify(message, success = false) {
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.toggle("success", success);
  toast.classList.add("visible");
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 2800);
}

function renderStreams() {
  const query = document.getElementById("streamSearch").value.trim().toLowerCase();
  const visible = streamData.filter(stream => {
    const matchesPlatform = activePlatform === "All" || stream.platform === activePlatform;
    const haystack = `${stream.name} ${stream.title} ${stream.game} ${stream.category}`.toLowerCase();
    return matchesPlatform && (!query || haystack.includes(query));
  });
  streamList.replaceChildren();
  if (!visible.length) {
    const empty = document.createElement("div");
    empty.className = "stream-empty";
    empty.textContent = "No sample streams match that search.";
    streamList.append(empty);
    return;
  }
  visible.forEach(stream => {
    const row = document.createElement("button");
    row.className = "stream-row";
    row.type = "button";
    row.setAttribute("aria-label", `Watch ${stream.name} on ${stream.platform}`);
    row.innerHTML = `<span class="stream-thumb ${stream.color}"><span>${stream.category.slice(0,2).toUpperCase()}</span></span><span class="stream-row-info"><span class="stream-row-title">${stream.name} <span class="stream-platform ${stream.platform === "Kick" ? "kick" : ""}">${stream.platform.toUpperCase()}</span></span><span class="stream-row-category">${stream.category}</span><span class="stream-row-meta"><span><i class="stream-live-dot"></i>${stream.viewers} watching</span><span>${stream.platform}</span></span></span>`;
    row.addEventListener("click", () => selectStream(stream));
    streamList.append(row);
  });
}

function selectStream(stream) {
  selectedStream = stream;
  document.getElementById("playerPlatform").textContent = stream.platform.toUpperCase();
  document.getElementById("playerName").textContent = stream.name;
  document.getElementById("playerGame").textContent = stream.game;
  document.getElementById("playerAvatar").textContent = stream.letter;
  document.getElementById("playerAvatar").className = `channel-avatar avatar-${stream.color}`;
  document.getElementById("playerStreamTitle").textContent = stream.title;
  document.getElementById("playerViewers").textContent = stream.viewers;
  document.getElementById("playerCategory").textContent = stream.category.toUpperCase();
  document.getElementById("sceneCaption").textContent = stream.scene;
  const ambient = document.querySelector(".player-ambient");
  ambient.className = `player-ambient ambient-${stream.color}`;
}

function resetEditor() {
  document.getElementById("editorSourceLabel").textContent = "NEW CLIP";
  document.getElementById("editorTitle").textContent = "Shape your moment";
  document.getElementById("editorSubtitle").textContent = "A few simple controls. Your clip, your way.";
  document.getElementById("canvasPlaceholder").hidden = false;
  document.getElementById("uploadedVideo").hidden = true;
  if (uploadedUrl) {
    URL.revokeObjectURL(uploadedUrl);
    uploadedUrl = "";
  }
  document.getElementById("uploadedVideo").removeAttribute("src");
  document.getElementById("placeholderTitle").textContent = "Your moment goes here";
  document.getElementById("placeholderBody").textContent = "Upload a video or clip from the Watchroom";
  document.getElementById("editorCanvas").classList.remove("sample-canvas", "sample-purple", "sample-orange", "sample-green", "sample-blue");
  document.getElementById("captionInput").value = "";
  document.getElementById("captionCount").textContent = "0 / 60";
  document.getElementById("captionOverlay").hidden = true;
}

function openEditorFromStream() {
  resetEditor();
  document.getElementById("editorSourceLabel").textContent = `${selectedStream.platform.toUpperCase()} · ${selectedStream.name.toUpperCase()}`;
  document.getElementById("editorTitle").textContent = "Clip this moment";
  document.getElementById("editorSubtitle").textContent = `A moment from ${selectedStream.name} is ready to shape.`;
  document.getElementById("placeholderTitle").textContent = selectedStream.title;
  document.getElementById("placeholderBody").textContent = `${selectedStream.name} · Watchroom preview`;
  document.getElementById("editorCanvas").classList.add("sample-canvas", `sample-${selectedStream.color}`);
  document.getElementById("outTime").textContent = "00:42";
  goTo("editor");
}

function openSampleClip(title) {
  resetEditor();
  const lowerTitle = title.toLowerCase();
  const stream = lowerTitle.includes("actually") ? streamData[1] : lowerTitle.includes("victory") ? streamData[2] : streamData[0];
  document.getElementById("editorSourceLabel").textContent = `${stream.platform.toUpperCase()} · ${stream.name.toUpperCase()}`;
  document.getElementById("editorTitle").textContent = title;
  document.getElementById("editorSubtitle").textContent = `A saved preview from ${stream.name}.`;
  document.getElementById("placeholderTitle").textContent = title;
  document.getElementById("placeholderBody").textContent = `${stream.name} · sample clip preview`;
  document.getElementById("editorCanvas").classList.add("sample-canvas", `sample-${stream.color}`);
  goTo("editor");
}

function openFilePicker() {
  document.getElementById("fileInput").click();
}

function loadVideo(file) {
  if (!file || !file.type.startsWith("video/")) {
    notify("Choose a video file to preview it.");
    return;
  }
  if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
  uploadedUrl = URL.createObjectURL(file);
  const video = document.getElementById("uploadedVideo");
  video.src = uploadedUrl;
  video.hidden = false;
  document.getElementById("canvasPlaceholder").hidden = true;
  document.getElementById("editorCanvas").classList.remove("sample-canvas", "sample-purple", "sample-orange", "sample-green", "sample-blue");
  document.getElementById("editorSourceLabel").textContent = "UPLOADED VIDEO";
  document.getElementById("editorTitle").textContent = file.name.replace(/\.[^.]+$/, "") || "Shape your moment";
  document.getElementById("editorSubtitle").textContent = "Your video is previewing locally in this browser.";
  goTo("editor");
}

function addSavedClip() {
  const title = document.getElementById("editorTitle").textContent.trim() || "New clip draft";
  const ratio = document.querySelector(".ratio-option.selected strong")?.textContent || "9:16";
  const card = document.createElement("button");
  card.className = "clip-card";
  card.type = "button";
  card.innerHTML = `<span class="clip-card-preview thumb-blue"><span class="clip-card-play">▶</span><span class="duration-chip">00:24</span><span class="clip-card-caption"></span></span><span class="clip-card-info"><strong></strong><small>Local draft <span>·</span> Just now</small><span class="format-tag"></span></span>`;
  card.querySelector(".clip-card-info strong").textContent = title;
  card.querySelector(".clip-card-caption").textContent = title.toUpperCase().slice(0, 24);
  card.querySelector(".format-tag").textContent = ratio;
  card.addEventListener("click", () => openSampleClip(title));
  document.getElementById("clipsGrid").prepend(card);
  savedClips += 1;
  document.getElementById("clipCount").textContent = savedClips;
  notify("Clip draft saved in My Clips.", true);
}

document.querySelectorAll("[data-page]").forEach(control => {
  control.addEventListener("click", event => {
    if (control.tagName === "A") event.preventDefault();
    const page = control.dataset.page;
    if (page === "editor") resetEditor();
    goTo(page);
  });
});

document.getElementById("topNewClip").addEventListener("click", () => { resetEditor(); goTo("editor"); });
document.getElementById("clipsNew").addEventListener("click", () => { resetEditor(); goTo("editor"); });
document.getElementById("uploadAction").addEventListener("click", openFilePicker);
document.getElementById("canvasUpload").addEventListener("click", openFilePicker);
document.getElementById("fileInput").addEventListener("change", event => {
  loadVideo(event.target.files[0]);
  event.target.value = "";
});
document.getElementById("streamSearch").addEventListener("input", renderStreams);
document.querySelectorAll(".platform-tab").forEach(tab => tab.addEventListener("click", () => {
  document.querySelectorAll(".platform-tab").forEach(item => item.classList.remove("selected"));
  tab.classList.add("selected");
  activePlatform = tab.dataset.platform;
  renderStreams();
}));
document.getElementById("browseMore").addEventListener("click", () => notify("More stream sources can be connected in a future version."));
document.querySelector(".refresh-streams").addEventListener("click", () => { renderStreams(); notify("Sample stream list refreshed."); });
document.getElementById("tutorialButton").addEventListener("click", () => notify("Watch → Mark → Shape → Export. That’s the whole flow."));
document.getElementById("dismissWatchNote").addEventListener("click", event => event.currentTarget.closest(".watch-note").remove());
document.getElementById("clipMoment").addEventListener("click", openEditorFromStream);
document.querySelectorAll("[data-open-sample]").forEach(button => button.addEventListener("click", () => openSampleClip(button.dataset.openSample)));
document.querySelectorAll(".ratio-option").forEach(option => option.addEventListener("click", () => {
  document.querySelectorAll(".ratio-option").forEach(item => item.classList.remove("selected"));
  option.classList.add("selected");
  const ratio = option.dataset.ratio;
  const canvas = document.getElementById("editorCanvas");
  canvas.classList.remove("ratio-portrait", "ratio-square", "ratio-landscape");
  canvas.classList.add(`ratio-${ratio}`);
  const dimensions = {portrait:"9:16 · 1080 × 1920",square:"1:1 · 1080 × 1080",landscape:"16:9 · 1920 × 1080"};
  document.getElementById("canvasDimensions").textContent = dimensions[ratio];
}));
document.getElementById("captionInput").addEventListener("input", event => {
  const value = event.target.value.slice(0, 60);
  if (event.target.value !== value) event.target.value = value;
  document.getElementById("captionCount").textContent = `${value.length} / 60`;
  const caption = document.getElementById("captionOverlay");
  caption.textContent = value || "YOUR TEXT HERE";
  caption.hidden = !value;
});
document.getElementById("cropToggle").addEventListener("click", event => {
  const row = event.currentTarget;
  const frame = document.getElementById("cropFrame");
  row.classList.toggle("on");
  frame.classList.toggle("visible");
});
document.getElementById("saveClip").addEventListener("click", addSavedClip);
document.getElementById("saveClipBottom").addEventListener("click", addSavedClip);
document.getElementById("backButton").addEventListener("click", () => {
  if (historyPosition > 0) { historyPosition -= 1; goTo(viewHistory[historyPosition], {fromHistory:true}); }
});
document.getElementById("forwardButton").addEventListener("click", () => {
  if (historyPosition < viewHistory.length - 1) { historyPosition += 1; goTo(viewHistory[historyPosition], {fromHistory:true}); }
});
document.getElementById("clipSearch").addEventListener("input", event => {
  const query = event.target.value.trim().toLowerCase();
  let visible = 0;
  document.querySelectorAll("#clipsGrid .clip-card").forEach(card => {
    const match = card.querySelector("strong").textContent.toLowerCase().includes(query);
    card.hidden = !match;
    if (match) visible++;
  });
  document.getElementById("emptyClipSearch").hidden = visible !== 0;
});
document.querySelector(".control-play").addEventListener("click", event => {
  const playing = event.currentTarget.textContent.trim() === "▶";
  event.currentTarget.textContent = playing ? "Ⅱ" : "▶";
  notify(playing ? "Preview playing." : "Preview paused.");
});
document.querySelector(".big-play").addEventListener("click", () => notify("Stream preview is a visual demo."));
document.querySelector(".timeline-control").addEventListener("click", event => {
  const label = event.currentTarget.querySelector("span");
  const playing = label.textContent === "Play preview";
  label.textContent = playing ? "Pause preview" : "Play preview";
});
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    goTo("watchroom");
    document.getElementById("streamSearch").focus();
  }
  if (event.key.toLowerCase() === "c" && document.getElementById("watchroomPage").classList.contains("active") && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) {
    openEditorFromStream();
  }
});

renderStreams();
