export const submitData = (postURL, body) => {
    (async () => {
        const response = await fetch(postURL, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: JSON.stringify(body)
        });
    })();
};