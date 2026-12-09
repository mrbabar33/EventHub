// Not logged in, or not an admin: send to login page
(function () {
  const user = getUser();
  if (!getToken() || !user || user.role !== 'admin') {
    location.href = '../pages/login.html';
  }
})();