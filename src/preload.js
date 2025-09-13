// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
//
//
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  runStreamLink: (
    vodUrl,
    startingTimestamp,
    matchDuration,
    runnerName,
    videoQuality,
    videoType,
  ) =>
    ipcRenderer.invoke(
      "run-streamlink",
      vodUrl,
      startingTimestamp,
      matchDuration,
      runnerName,
      videoQuality,
      videoType,
    ),
  runFfmpeg: (input1, input2, label1, label2, stackType, outputFile) =>
    ipcRenderer.invoke(
      "run-ffmpeg",
      input1,
      input2,
      label1,
      label2,
      stackType,
      outputFile,
    ),
  getVideoPath: (videoName) => ipcRenderer.invoke("get-video-path", videoName),
});
