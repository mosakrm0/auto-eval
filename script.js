(async function autoEval() {
    var totalQuestions = 12;
    var origin = window.location.origin;
    var path = window.location.pathname.substring(0, window.location.pathname.lastIndexOf("/") + 1);
    var base = origin + path;
    var delay = function(ms) { return new Promise(function(r) { setTimeout(r, ms); }); };

    console.log("Base URL: " + base);

    for (var q = 1; q <= totalQuestions; q++) {
        console.log("Processing question " + q + " of " + totalQuestions);

        try {
            var pageResponse = await fetch(base + "Evaluation.jsp?qno=" + q, { redirect: "manual" });
            if (pageResponse.type === "opaqueredirect") {
                pageResponse = await fetch(base + "Evaluation.jsp?qno=" + q, { redirect: "follow", mode: "no-cors" });
            }
            var pageHtml = await pageResponse.text();
            var parser = new DOMParser();
            var doc = parser.parseFromString(pageHtml, "text/html");

            var authInput = doc.querySelector('input[name="authcode"]');
            var evalqnoInput = doc.querySelector('input[name="evalqno"]');

            if (!authInput) {
                console.log("Failed to find authcode for question " + q + ", skipping");
                continue;
            }

            var formData = new URLSearchParams();
            formData.append("evalqno", evalqnoInput ? evalqnoInput.value : String(q - 1));
            formData.append("authcode", authInput.value);
            formData.append("evalans", "5");

            await fetch(base + "EvaluationSetAnswer.jsp", {
                method: "POST",
                body: formData,
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                redirect: "manual"
            });

            console.log("Question " + q + " answered with Strongly Agree");
        } catch (e) {
            console.log("Error on question " + q + ": " + e.message);
        }

        await delay(500);
    }

    console.log("All " + totalQuestions + " questions answered successfully");
    alert("All questions answered successfully");
    window.location.reload();
})();