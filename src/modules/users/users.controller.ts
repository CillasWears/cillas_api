import { Controller, Get, Put, Post, Delete, UseGuards, Body, Param } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
 constructor(private usersService: UsersService) { }

 @Get('profile')
 @ApiOperation({ summary: 'Get user profile' })
 @ApiResponse({ status: 200, description: 'User profile retrieved successfully' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 getProfile(@CurrentUser() user: any) {
  return this.usersService.getProfile(user.id);
 }

 @Put('profile')
 @ApiOperation({ summary: 'Update user profile' })
 @ApiResponse({ status: 200, description: 'User profile updated successfully' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 updateProfile(@CurrentUser() user: any, @Body() dto: UpdateProfileDto) {
  return this.usersService.updateProfile(user.id, dto);
 }

 @Post('address')
 @ApiOperation({ summary: 'Add user address' })
 @ApiResponse({ status: 201, description: 'Address added successfully' })
 @ApiResponse({ status: 400, description: 'Maximum of 5 addresses allowed' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 addAddress(@CurrentUser() user: any, @Body() dto: CreateAddressDto) {
  return this.usersService.addAddress(user.id, dto);
 }

 @Delete('address/:id')
 @ApiOperation({ summary: 'Delete user address' })
 @ApiResponse({ status: 200, description: 'Address deleted successfully' })
 @ApiResponse({ status: 400, description: 'Cannot delete default address when others exist' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 @ApiResponse({ status: 404, description: 'Address not found' })
 deleteAddress(@CurrentUser() user: any, @Param('id') addressId: string) {
  return this.usersService.deleteAddress(user.id, addressId);
 }
}