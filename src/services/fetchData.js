export const getData = async (postURL, cors = true) => {
  const response = fetch(postURL, {
    method: 'GET',
    credentials: cors ? "include" : "omit"
  });
  return response;
}
