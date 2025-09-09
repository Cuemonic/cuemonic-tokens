import AWS from 'aws-sdk';
import fs from 'fs-extra';
import 'dotenv/config';

const accountid = process.env.CLOUDFLARE_ACCOUNT_ID;
const access_key_id = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
const access_key_secret = process.env.CLOUDFLARE_R2_ACCESS_KEY_SECRET;

console.log('Starting upload to Cloudflare R2...');
console.log('Using account ID:', accountid);
console.log('Using access key ID:', access_key_id);
console.log('Using access key secret:', access_key_secret);

// Check for required environment variables
if (!accountid || !access_key_id || !access_key_secret) {
  console.error('Error: Missing required environment variables.');
  process.exit(1);
}
// Create an S3 client
const s3 = new AWS.S3({
  endpoint: `https://${accountid}.eu.r2.cloudflarestorage.com`,
  accessKeyId: `${access_key_id}`,
  secretAccessKey: `${access_key_secret}`,
  signatureVersion: "v4",
});

// Enter your bucket name here
const bucketName = 'cuemonic-tokens';

// Change working directory to ./build
process.chdir('build');
const files = fs.walkSync('./');

s3.createBucket({ Bucket: bucketName }, function () {
  files.forEach(function (file) {
    const options = {
      Bucket: bucketName,
      Key: file,
      Body: fs.readFileSync(file),
    };
    s3.putObject(options, function (err) {
      if (err) console.log(err);
      else console.log('Successfully uploaded data to ' + bucketName + '/' + file);
    });
  });
});