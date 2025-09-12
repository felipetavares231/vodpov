const name = document.getElementById("name");
const loadButton = document.getElementById("loadButton");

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
      let matchMetaData = [];

      match.players.forEach((player) => {
        let runnerVod = match.vod.find((vod) => vod.uuid == player.uuid);
        let p = {
          nickname: player.nickname,
          vod: runnerVod.url,
          startingTimestamp: runnerVod.startsAt,
          matchDuration: match.result.time,
        };
        matchMetaData.push(p);
      });

      console.log(matchMetaData);
    });

    matchesContainer.appendChild(div);
  });
}
