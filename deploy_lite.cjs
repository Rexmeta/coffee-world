const { execSync } = require('child_process');
const fs = require('fs');

console.log("Deployment script started...");

try {
  const env = fs.readFileSync('.env', 'utf8');
  const match = env.match(/cf_token=(.+)/);
  const token = match && match[1].trim();

  if (!token) {
    console.error("Cloudflare token not found in .env");
    process.exit(1);
  }

  process.env.CLOUDFLARE_API_TOKEN = token;
  // Ensure node is in PATH
  process.env.PATH = "C:\\Program Files\\nodejs;" + process.env.PATH;

  console.log("Setting up environment...");
  console.log("Running wrangler deployment...");

  const output = execSync('npx -y wrangler pages deploy dist --project-name coffee-world --branch main', { encoding: 'utf8' });
  console.log("Deployment successful!");
  console.log(output);
} catch (error) {
  console.error("Deployment failed:");
  console.error(error.message);
  if (error.stdout) console.log("STDOUT:", error.stdout);
  if (error.stderr) console.error("STDERR:", error.stderr);
  process.exit(1);
}
