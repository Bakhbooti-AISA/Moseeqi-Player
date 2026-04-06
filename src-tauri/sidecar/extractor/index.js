const { spawn } = require("node:child_process");

async function runYtDlp(url) {
    return new Promise((resolve, reject) => {
        const child = spawn("yt-dlp", ["-j", "-f", "ba", url], {
            stdio: ["ignore", "pipe", "pipe"],
        });

        let stdout = "";
        let stderr = "";

        child.stdout.on("data", (chunk) => {
            stdout += chunk.toString();
        });

        child.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });

        child.on("error", (err) => {
            reject(err);
        });

        child.on("close", (code) => {
            if (code !== 0) {
                reject(new Error(stderr || `yt-dlp exited with code ${code}`));
                return;
            }

            try {
                const info = JSON.parse(stdout);

                const result = {
                    id: info.id,
                    title: info.title,
                    author: info.uploader || null,
                    lengthSeconds: Number(info.duration || 0),
                    thumbnail: info.thumbnail || null,
                    audioUrl: info.url,
                    originalUrl: url,
                };

                resolve(result);
            } catch (err) {
                reject(err);
            }
        });
    });
}

async function main() {
    const url = process.argv[2];

    if (!url) {
        console.error("Missing YouTube URL");
        process.exit(1);
    }

    try {
        const result = await runYtDlp(url);
        console.log(JSON.stringify(result));
    } catch (err) {
        console.error(err.message || String(err));
        process.exit(1);
    }
}

main();