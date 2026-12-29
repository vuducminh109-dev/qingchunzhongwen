// Mã hóa một bài giảng: BG_KHOA=<chìa base64> node khoa-bai.mjs <tệp.html> <tệp.khoa>. Không bao giờ ghi chìa vào repo.
import{readFileSync,writeFileSync}from'fs';import{gzipSync}from'zlib';import{randomBytes,createCipheriv}from'crypto';
const[,,vao,ra]=process.argv,iv=randomBytes(12),c=createCipheriv('aes-256-gcm',Buffer.from(process.env.BG_KHOA,'base64'),iv);
writeFileSync(ra,Buffer.concat([iv,c.update(gzipSync(readFileSync(vao),{level:9})),c.final(),c.getAuthTag()]));
