import http from "k6/http";
import { check, sleep } from "k6";
 
export const options = {
  scenarios: {
    constant_arrival_rate_demo: {
      executor: "constant-arrival-rate",
      rate: 2, // start 2 iterations...
      timeUnit: "1s", // ...per second  (= 2 req/s, gentle on the free API)
      duration: "45s", // hold that rate for 45 seconds
      preAllocatedVUs: 5, // create 5 VUs before starting
      maxVUs: 20, // allow up to 20 VUs if needed to keep the rate
    },
  },
};
 
export default function () {
  const res = http.get("https://randomuser.me/api/");
 
  let user = null;
  try {
    user = res.json("results")[0];
  } catch (e) {
    user = null;
  }
 
  const first = user?.name?.first;
  const last = user?.name?.last;
  const email = user?.email;
  const username = user?.login?.username;
  const picture = user?.picture?.medium;
 
  if (__VU === 1 && __ITER === 0) {
    console.log(`Correlated -> ${first} ${last} | ${username} | ${email} | ${picture}`);
  }
 
  check(res, {
    "status is 200": (r) => r.status === 200,
    "has first name": () => !!first,
    "has last name": () => !!last,
    "has email": () => !!email,
    "has username": () => !!username,
    "has picture.medium": () => !!picture,
  });

}