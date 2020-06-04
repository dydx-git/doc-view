export const getData = postURL => {
    return (async () => {
        const response = await fetch(postURL)
            .then(response => response.json())
            .then(json => json)
            .catch(error => {
                return error;
            });
        return response;
    })();
};