import { BadRequestException } from '@nestjs/common';
import { Request } from 'express';
import { FileFilterCallback } from 'multer';
import { memoryStorage } from 'multer';

export const multerOptions = {
 storage: memoryStorage(),
 limits: {
  fileSize: 5 * 1024 * 1024, // 5MB limit
 },
 fileFilter: (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
   return cb(
    new BadRequestException('Only image files (jpg, jpeg, png, webp) are allowed') as any,
    false,
   );
  }
  cb(null, true);
 },
};
