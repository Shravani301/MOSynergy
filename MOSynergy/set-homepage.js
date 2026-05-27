const fs = require("fs");

const env = process.env.REACT_APP_ENV;

const packageJsonPath = "./package.json";
const manifestJsonPath = "./public/manifest.json";

if (fs.existsSync(packageJsonPath)) {
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));

  if (env === "uat") {
    packageJson.homepage = "/synergyui";
  } else {
    delete packageJson.homepage;
  }

  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
}

if (fs.existsSync(manifestJsonPath)) {
  const manifestJson = JSON.parse(fs.readFileSync(manifestJsonPath, "utf8"));

  if (env === "uat") {
    manifestJson.start_url = "/synergyui";
  } else {
    manifestJson.start_url = "/";
  }

  fs.writeFileSync(manifestJsonPath, JSON.stringify(manifestJson, null, 2));
}
