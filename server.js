
const express = require("express");
const http = require("http");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3100;
const PIN = process.env.ACCESS_PIN || "8274";

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, "public");
const DATA_FILE = path.join(ROOT, "portfolio.txt");
const EXE_FILE = path.join(ROOT, "main.exe");

app.use(express.static(PUBLIC));

function readPortfolio() {
    const defaults = {
        name: "Your Name",
        role: "Developer",
        location: "India",
        email: "your@email.com",
        phone: "",
        about: "Welcome to my professional portfolio.",
        skills: "C++, HTML, CSS, JavaScript",
        education: "Add your education details",
        projects: "My First Project - Project description",
        github: "",
        linkedin: ""
    };

    try {
        if (!fs.existsSync(DATA_FILE)) return defaults;

        const lines = fs.readFileSync(DATA_FILE, "utf8")
            .replace(/\r/g, "")
            .split("\n");

        const keys = Object.keys(defaults);
        const result = { ...defaults };

        keys.forEach((key, index) => {
            if (lines[index] !== undefined && lines[index] !== "") {
                result[key] = lines[index];
            }
        });

        result.skills = result.skills.split(",").map(s => s.trim()).filter(Boolean);
        result.projects = result.projects.split("|").map(s => s.trim()).filter(Boolean);

        return result;
    } catch (error) {
        console.error("Portfolio read error:", error);
        return defaults;
    }
}

app.get("/api/portfolio", (req, res) => {
    res.json(readPortfolio());
});

app.get("/portfolio", (req, res) => {
    res.sendFile(path.join(PUBLIC, "portfolio.html"));
});

// One shared C++ process for all connected devices.
let cppProcess = null;
let runTimer = null;
let outputSize = 0;

function sendToAuthenticatedClients(event, data) {
    for (const socket of io.sockets.sockets.values()) {
        if (socket.authenticated) {
            socket.emit(event, data);
        }
    }
}

function stopCpp(message) {
    if (cppProcess) {
        const processToStop = cppProcess;
        cppProcess = null;

        if (runTimer) clearTimeout(runTimer);
        runTimer = null;

        processToStop.kill();

        if (message) {
            sendToAuthenticatedClients("terminal-output", "\r\n" + message + "\r\n");
        }

        sendToAuthenticatedClients("program-finished");
    }
}

io.on("connection", (socket) => {
    socket.authenticated = false;

    socket.on("authenticate", (pin) => {
        if (String(pin) === PIN) {
            socket.authenticated = true;
            socket.emit("auth-result", { success: true });
            socket.emit("terminal-output", "\r\nConnected successfully.\r\n");
            socket.emit("portfolio-data", readPortfolio());
        } else {
            socket.emit("auth-result", {
                success: false,
                message: "Incorrect PIN."
            });
        }
    });

    socket.on("run", () => {
        if (!socket.authenticated) return;

        if (cppProcess) {
            socket.emit("terminal-output", "\r\nC++ program is already running.\r\n");
            return;
        }

        if (!fs.existsSync(EXE_FILE)) {
            socket.emit("terminal-output", "\r\nmain.exe not found. Compile main.cpp first.\r\n");
            return;
        }

        outputSize = 0;

        cppProcess = spawn(EXE_FILE, [], {
            cwd: ROOT,
            windowsHide: true,
            shell: false
        });

        sendToAuthenticatedClients("terminal-output",
            "\r\nStarting SanchitBuilds Portfolio Manager...\r\n");

        sendToAuthenticatedClients("program-state", true);

        const activeProcess = cppProcess;

        activeProcess.stdout.on("data", (data) => {
            if (activeProcess !== cppProcess) return;

            outputSize += data.length;

            if (outputSize > 1024 * 1024) {
                stopCpp("Output limit reached. Program stopped.");
                return;
            }

            sendToAuthenticatedClients("terminal-output", data.toString());
        });

        activeProcess.stderr.on("data", (data) => {
            if (activeProcess === cppProcess) {
                sendToAuthenticatedClients("terminal-output", data.toString());
            }
        });

        activeProcess.on("error", (error) => {
            if (activeProcess === cppProcess) {
                sendToAuthenticatedClients("terminal-output",
                    "\r\nExecution error: " + error.message + "\r\n");
                stopCpp();
            }
        });

        activeProcess.on("close", (code) => {
            if (activeProcess !== cppProcess) return;

            cppProcess = null;

            if (runTimer) clearTimeout(runTimer);
            runTimer = null;

            sendToAuthenticatedClients("terminal-output",
                "\r\nProgram finished. Exit code: " + code + "\r\n");

            sendToAuthenticatedClients("program-finished");
        });

        runTimer = setTimeout(() => {
            if (cppProcess === activeProcess) {
                stopCpp("Five-minute execution limit reached.");
            }
        }, 5 * 60 * 1000);
    });

    socket.on("input", (value) => {
        if (!socket.authenticated || !cppProcess || !cppProcess.stdin.writable) {
            return;
        }

        const safeInput = String(value).slice(0, 2000);
        cppProcess.stdin.write(safeInput + "\n");
    });

    socket.on("stop", () => {
        if (socket.authenticated) {
            stopCpp("Program stopped by user.");
        }
    });

    socket.on("disconnect", () => {
        // Do not kill the shared program when one device disconnects.
        // Another authenticated device can continue interacting with it.
    });
});

// Detect C++ data updates.
let previousData = "";

fs.watchFile(DATA_FILE, { interval: 500 }, () => {
    try {
        const currentData = fs.readFileSync(DATA_FILE, "utf8");

        if (currentData !== previousData) {
            previousData = currentData;
            io.emit("portfolio-data", readPortfolio());
            console.log("Portfolio updated and broadcast to connected devices.");
        }
    } catch (error) {
        // File may be temporarily unavailable while being written.
    }
});

server.listen(PORT, "0.0.0.0", () => {
    console.log("\n========================================");
    console.log("   SANCHITBUILDS LIVE PORTFOLIO SERVER");
    console.log("========================================");
    console.log("Terminal : http://localhost:" + PORT);
    console.log("Portfolio: http://localhost:" + PORT + "/portfolio");
    console.log("PIN      : " + PIN);
    console.log("========================================\n");
});
