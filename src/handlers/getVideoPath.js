const { ipcMain } = require("electron");
const path = require("path");

function registerGetVideoPath() {
  ipcMain.handle("get-video-path", (event, videoName) => {
    return new Promise((resolve, reject) => {
      let outputPath = path.join(__dirname, "../../", videoName);
      resolve(outputPath);
    });
  });
}

module.exports = { registerGetVideoPath };
