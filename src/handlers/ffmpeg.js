const { ipcMain } = require("electron");
const { spawn } = require("child_process");

function registerFfmpegHandler() {
  ipcMain.handle(
    "run-ffmpeg",
    (
      event,
      input1,
      input2,
      label1,
      label2,
      stackType,
      outputFile = "video.mp4",
    ) => {
      return new Promise((resolve, reject) => {
        let filterComplex;
        if (stackType == "vertical") {
          filterComplex = `[0:v][1:v]vstack=inputs=2[v]; [v]drawtext=text='${label1}':x=10:y=10:fontsize=12:fontcolor=white, drawtext=text='${label2}':x=10:y=H/2+10:fontsize=12:fontcolor=white[vfinal]; [0:a][1:a]amix=inputs=2[a]`;
        } else {
          filterComplex = `[0:v][1:v]hstack=inputs=2[v]; [v]drawtext=text='${label1}':x=10:y=10:fontsize=12:fontcolor=white, drawtext=text='${label2}':x=W/2+10:y=10:fontsize=12:fontcolor=white[vfinal]; [0:a][1:a]amix=inputs=2[a]`;
        }

        const args = [
          "-y", //force overwrites
          "-i",
          input1,
          "-i",
          input2,
          "-filter_complex",
          filterComplex,
          "-map",
          "[vfinal]",
          "-map",
          "[a]",
          "-c:a",
          "aac",
          "-b:a",
          "192k",
          outputFile,
        ];

        console.log("Running ffmpeg with args:", args.join(" "));

        const ffmpeg = spawn("ffmpeg", args);

        ffmpeg.stdout.on("data", (data) => {
          console.log(`stdout: ${data}`);
        });

        ffmpeg.stderr.on("data", (data) => {
          console.error(`stderr: ${data}`);
        });

        ffmpeg.on("close", (code) => {
          console.log(`ffmpeg exited with code ${code}`);
          if (code === 0) {
            resolve(outputFile);
          } else {
            reject(new Error(`ffmpeg exited with code ${code}`));
          }
        });
      });
    },
  );
}

module.exports = { registerFfmpegHandler };
