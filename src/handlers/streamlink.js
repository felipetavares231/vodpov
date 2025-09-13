const { ipcMain } = require("electron");
const { spawn } = require("child_process");
const { formatMS } = require("../utils/formatMS");

function registerStreamLinkHandler() {
  ipcMain.handle(
    "run-streamlink",
    (
      event,
      vodUrl,
      startingTimestamp,
      matchDuration,
      runnerName,
      videoQuality,
      videoType,
    ) => {
      return new Promise((resolve, reject) => {
        let outputPath = `${runnerName}.mp4`;
        console.log("VIDEOTYPE = ", videoType);
        const args = [
          "--hls-live-restart",
          "--hls-start-offset",
          `${formatMS(startingTimestamp)}`,
          "--hls-duration",
          `${videoType == "preview" ? formatMS(10000) : formatMS(matchDuration)}`,
          `${vodUrl}`,
          `${videoQuality}`,
          "-o",
          outputPath,
          "--force", //force overwrite videos
        ];

        console.log(args);

        const streamlink = spawn("streamlink", args);

        streamlink.stdout.on("data", (data) => {
          console.log(`stdout: ${data}`);
        });

        streamlink.stderr.on("data", (data) => {
          console.error(`stderr: ${data}`);
        });

        streamlink.on("close", (code) => {
          console.log(`Process exited with code ${code}`);
          if (code === 0) {
            resolve(outputPath);
          } else {
            reject(new Error(`streamlink exited with code ${code}`));
          }
        });
      });
    },
  );
}

module.exports = { registerStreamLinkHandler };
