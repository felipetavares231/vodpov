function formatMS(ms) {
  // Convert milliseconds to total seconds
  const totalSeconds = Math.floor(ms / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  // Pad each value with leading zeros
  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  return `${hh}:${mm}:${ss}`;
}
const name = document.getElementById("name");
const outputFileName = document.getElementById("outputFileName");
const offsetP1 = document.getElementById("offsetp1");
const offsetP2 = document.getElementById("offsetp2");
const loadButton = document.getElementById("loadButton");
const logButton = document.getElementById("logButton");

let selectedStackType = null;
let selectedQuality = null;
let selectedVideoType = null;
const stackTypeRadios = document.querySelectorAll('input[name="stackType"]');
const qualityRadios = document.querySelectorAll('input[name="quality"]');
const videoTypeRadios = document.querySelectorAll('input[name="videoType"]');

const videoPlayer = document.getElementById("videoPlayer");
videoPlayer.style.width = 0;
videoPlayer.style.height = 0;

//async function testvid() {
//  let samplevideo = await window.api.getVideoPath("testvid.mp4");
//  console.log("SAMPLEVID: ", samplevideo);
//  videoPlayer.src = `file://${samplevideo}`;
//  videoPlayer.style.width = "640px";
//  videoPlayer.style.height = "360px";
//  videoPlayer.load();
//  videoPlayer.play();
//}
//testvid();

stackTypeRadios.forEach((radio) => {
  radio.addEventListener("change", () => {
    selectedStackType = radio.value.toLowerCase();
    console.log("selected stack type: ", selectedStackType);
  });
});

qualityRadios.forEach((radio) => {
  radio.addEventListener("change", () => {
    selectedQuality = radio.value.toLowerCase();
    console.log("selected quality: ", selectedQuality);
  });
});

videoTypeRadios.forEach((radio) => {
  radio.addEventListener("change", () => {
    selectedVideoType = radio.value.toLowerCase();
    console.log("selected video type: ", selectedVideoType);
  });
});

const matchesContainer = document.getElementById("matchesContainer");

let matchesToShow = [];

loadButton.addEventListener("click", async () => {
  const res = await fetch(
    `https://mcsrranked.com/api/users/${name.value}/matches?type=2`,
  );
  const data = await res.json();
  matchesToShow = data.data.filter((match) => match.vod.length > 1);
  renderMatches();
});

let paths = [];
logButton.addEventListener("click", () => {
  console.log("SELECTED OFFSETS: ", offsetP1.value, " ", offsetP2.value);
  console.log("SELECTED VIDEO TYPE: ", selectedVideoType);
});

async function callFfmpeg(stackType, outputFile) {
  console.log("paths from the callffmpeg function -> ", paths);
  await window.api.runFfmpeg(
    paths[0],
    paths[1],
    paths[0].split(".")[0],
    paths[1].split(".")[0],
    stackType,
    outputFile,
  );
  paths = [];
  let videoPath = await window.api.getVideoPath(outputFile);
  console.log("LOGGING VIDEO PATH", videoPath);

  videoPlayer.src = `file://${videoPath}`;
  videoPlayer.style.width = "640px";
  videoPlayer.style.height = "360px";
  videoPlayer.load();
  videoPlayer.play();
}

async function callStreamLink(matchData, offset) {
  console.log(
    "SENDING OFFSET ",
    Number(offset) * 1000,
    " TO ",
    matchData.nickname,
  );
  const outputFilePath = await window.api.runStreamLink(
    matchData.vod,
    (matchData.date - matchData.startingTimestamp) * 1000 -
      matchData.matchDuration -
      15000 +
      Number(offset) * 1000,
    matchData.matchDuration + 15000,
    matchData.nickname,
    selectedQuality || "best",
    selectedVideoType,
  );
  paths.push(outputFilePath);
  if (paths.length + 1 > 1) {
    console.log("calling ffmpeg with paths: ", paths);
    callFfmpeg(
      selectedStackType,
      `${outputFileName.value}.mp4` || "output.mp4",
    );
  }
}
function handleMatchClick(match) {
  let matchMetaData = [];

  match.players.forEach((player) => {
    let runnerVod = match.vod.find((vod) => vod.uuid == player.uuid);
    let p = {
      nickname: player.nickname,
      vod: runnerVod.url,
      startingTimestamp: runnerVod.startsAt,
      matchDuration: match.result.time,
      date: match.date,
    };
    matchMetaData.push(p);
  });

  matchMetaData.forEach((matchData, index) => {
    let offset = index == 0 ? offsetP1.value : offsetP2.value;
    callStreamLink(matchData, offset);
  });
}

function renderMatches() {
  matchesContainer.innerHTML = "";
  matchesToShow.forEach((match) => {
    const div = document.createElement("div");
    div.classList.add("match-card");
    div.textContent = `${match.id} || ${match.players[0].nickname} - ${match.players[1].nickname} - ${formatMS(match.result.time)}`;

    div.style.padding = "10px";
    div.style.border = "1px solid black";
    div.style.borderRadius = "4px";
    div.style.marginTop = "1px";
    div.style.cursor = "pointer"; // makes it look clickable
    div.style.transition = "background-color 0.2s"; // smooth hover effect

    div.onmouseover = () => {
      div.style.backgroundColor = "#f0f0f0";
    };
    div.onmouseout = () => {
      div.style.backgroundColor = "white";
    };

    div.addEventListener("click", () => {
      handleMatchClick(match);
    });

    matchesContainer.appendChild(div);
  });
}
