let token: string | null = localStorage.getItem("urja_token");

export const setAuthToken = (t: string | null) => { 
  token = t; 
  if (t) {
    localStorage.setItem("urja_token", t); 
  } else {
    localStorage.removeItem("urja_token");
  }
};

export const getAuthToken = () => token;
