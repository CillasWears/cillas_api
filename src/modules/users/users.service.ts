import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';

type UserWithoutPassword = Omit<Prisma.UserGetPayload<{}>, 'password'> & {
  addresses?: Prisma.AddressGetPayload<{}>[];
};

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }

  async getProfile(userId: string): Promise<UserWithoutPassword> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { addresses: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, ...result } = user;
    return result;
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<UserWithoutPassword> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        firstName: dto.firstName ?? user.firstName,
        lastName: dto.lastName ?? user.lastName,
      },
    });

    const { password, ...result } = updatedUser;
    return result;
  }

  async addAddress(
    userId: string,
    dto: CreateAddressDto,
  ): Promise<Prisma.AddressGetPayload<any>> {
    const count = await this.prisma.address.count({
      where: { userId },
    });

    if (count >= 5) {
      throw new BadRequestException('Maximum of 5 addresses allowed');
    }

    if (dto.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    const shouldBeDefault = count === 0 || dto.isDefault;

    return this.prisma.address.create({
      data: {
        ...dto,
        userId,
        isDefault: shouldBeDefault,
      },
    });
  }

  async deleteAddress(userId: string, addressId: string) {
    const address = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    if (address.isDefault) {
      const otherAddresses = await this.prisma.address.findMany({
        where: { userId, id: { not: addressId } },
      });

      if (otherAddresses.length > 0) {
        throw new BadRequestException(
          'Cannot delete default address. Set another address as default first.',
        );
      }
    }

    await this.prisma.address.delete({
      where: { id: addressId },
    });

    return { message: 'Address deleted successfully' };
  }
}
