const name = document.getElementById("name");
const loadButton = document.getElementById("loadButton");
const logButton = document.getElementById("logButton");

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
  console.log(paths);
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
}

async function callStreamLink(matchData) {
  const outputFilePath = await window.api.runStreamLink(
    matchData.vod,
    (matchData.date - matchData.startingTimestamp) * 1000 -
      matchData.matchDuration -
      15000,
    matchData.matchDuration + 15000,
    matchData.nickname,
    "worst",
  );
  paths.push(outputFilePath);
  if (paths.length + 1 > 1) {
    console.log("calling ffmpeg with paths: ", paths);
    callFfmpeg("horizontal", "outputtest.mp4"); //TODO: get the stackType from the user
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

  matchMetaData.forEach((matchData) => {
    callStreamLink(matchData);
  });
}

function renderMatches() {
  matchesContainer.innerHTML = "";
  matchesToShow.forEach((match) => {
    const div = document.createElement("div");
    div.classList.add("match-card");
    div.textContent = `${match.id} || ${match.players[0].nickname} - ${match.players[1].nickname}`;

    div.style.padding = "10px";
    div.style.border = "1px solid black";
    div.style.borderRadius = "4px";
    div.style.marginTop = "1px";

    div.addEventListener("click", () => {
      handleMatchClick(match);
    });

    matchesContainer.appendChild(div);
  });
}
