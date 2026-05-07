import { BadRequestException, Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService {

 async uploadImage(file: Express.Multer.File): Promise<string> {
  return new Promise((resolve, reject) => {
   const uploadStream = cloudinary.uploader.upload_stream(
    {
     resource_type: 'image',
     folder: 'cillas-wears/products',
     transformation: [
      { width: 1200, crop: 'limit' },
      { quality: 'auto' },
      { fetch_format: 'auto' },
     ],
    },
    (error, result) => {
     if (error || !result) {
      console.error('Cloudinary upload error:', error);
      reject(new BadRequestException('Image upload failed'));
     } else {

      resolve(result.secure_url);
     }
    },
   );

   uploadStream.end(file.buffer);
  });
 }

 async deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
 }

 extractPublicId(url: string): string {
  const parts = url.split('/');
  const filename = parts[parts.length - 1];
  const folder = parts[parts.length - 2];
  return `${folder}/${filename.split('.')[0]}`;
 }
}