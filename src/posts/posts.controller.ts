import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { PostsService } from './posts.service';
import { Auth } from 'src/shared/decorators/auth.decorator';
import { AuthType, ConditionGuard } from 'src/shared/constants/auth.constant';
import { ActiveUser } from 'src/shared/decorators/active.user.decorator';
import { CreatePostBodyDTO, GetPostItemDTO } from './posts.dto';

@Controller('posts')
export class PostsController {
  constructor(private readonly postService: PostsService) {}

  @Auth([AuthType.Bearer, AuthType.APIKey], { condition: ConditionGuard.And })
  @Get()
  async getPosts(@ActiveUser('userId') userId: number) {
    return await this.postService.getPosts(userId).then((posts) => posts.map((post) => new GetPostItemDTO(post)));
  }

  @Auth([AuthType.Bearer], { condition: ConditionGuard.Or })
  @Post()
  createPosts(@Body() body: CreatePostBodyDTO, @ActiveUser('userId') userId: number) {
    return this.postService.createPost(body, userId);
  }

  @Auth([AuthType.Bearer], { condition: ConditionGuard.Or })
  @Get(':id')
  async getPost(@Param('id') id: number) {
    return new GetPostItemDTO(await this.postService.getPost(id));
  }

  @Put(':id')
  @Auth([AuthType.Bearer])
  async updatePost(@Body() body: CreatePostBodyDTO, @Param('id') id: number, @ActiveUser('userId') userId: number) {
    return new GetPostItemDTO(
      await this.postService.updatePost({
        postId: id,
        body,
        userId,
      }),
    );
  }

  @Delete(':id')
  @Auth([AuthType.Bearer], { condition: ConditionGuard.Or })
  deletePost(@Param('id') id: number, @ActiveUser('userId') userId: number) {
    return this.postService.deletePost(id, userId);
  }
}
