const BACKEND = "http://localhost:8000";

document.getElementById("run").onclick = async () => {
  const q = document.getElementById("query").value;

  const res = await fetch(`${BACKEND}/query?query=${encodeURIComponent(q)}`, {
    method: "POST"
  });

  const data = await res.json();
  document.getElementById("output").innerText = JSON.stringify(data, null, 2);
};
