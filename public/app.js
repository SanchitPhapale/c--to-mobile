
const socket = io();

const status = document.getElementById("status");
const pin = document.getElementById("pin");
const connectBtn = document.getElementById("connectBtn");
const runBtn = document.getElementById("runBtn");
const stopBtn = document.getElementById("stopBtn");
const output = document.getElementById("output");
const inputForm = document.getElementById("inputForm");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");

let authenticated = false;
let running = false;

function print(message) {
    output.textContent += message;
    output.scrollTop = output.scrollHeight;
}

function setRunning(value) {
    running = value;
    runBtn.disabled = !authenticated || value;
    stopBtn.disabled = !authenticated || !value;
    userInput.disabled = !authenticated || !value;
    sendBtn.disabled = !authenticated || !value;
}

socket.on("connect", () => {
    status.textContent = "Server connected";
});

socket.on("disconnect", () => {
    status.textContent = "Disconnected";
    authenticated = false;
    setRunning(false);
});

connectBtn.addEventListener("click", () => {
    if (!socket.connected) {
        print("\r\nServer connection unavailable.\r\n");
        return;
    }

    socket.emit("authenticate", pin.value);
});

socket.on("auth-result", (result) => {
    if (result.success) {
        authenticated = true;
        status.textContent = "Authenticated";
        runBtn.disabled = running;
        print("\r\nAccess granted. You can start the C++ manager.\r\n");
    } else {
        authenticated = false;
        status.textContent = "Incorrect PIN";
        print("\r\n" + result.message + "\r\n");
    }
});

runBtn.addEventListener("click", () => {
    if (!authenticated || running) return;

    output.textContent = "";
    setRunning(true);
    socket.emit("run");
});

stopBtn.addEventListener("click", () => {
    socket.emit("stop");
});

socket.on("program-state", (value) => {
    setRunning(value);
});

socket.on("terminal-output", (message) => {
    print(message);
});

socket.on("program-finished", () => {
    setRunning(false);
});

inputForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!authenticated || !running) return;

    const value = userInput.value;

    if (!value.trim()) return;

    print("\r\n> " + value + "\r\n");
    socket.emit("input", value);

    userInput.value = "";
    userInput.focus();
});

clearBtn.addEventListener("click", () => {
    output.textContent = "";
});
