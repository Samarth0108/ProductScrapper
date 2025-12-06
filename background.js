const BACKEND = "http://localhost:8000";

chrome.runtime.onMessage.addListener(async (msg) => {
    if (msg.type === "INGEST_PRODUCT") {
        console.log("📩 Received product:", msg.payload);

        try {
            const res = await fetch(`${BACKEND}/ingest`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify([msg.payload])
            });

            console.log("✅ Backend response:", await res.json());
        } catch (err) {
            console.error("❌ Error sending to backend:", err);
        }
    }
});
