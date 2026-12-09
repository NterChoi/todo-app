import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './entities/project.entity.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  async findAll(userId: string) {
    return await this.projectRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'ASC' },
    });
  }

  async findOne(userId: string, projectId: string) {
    const project = await this.projectRepository.findOne({
      where: { id: projectId, user: { id: userId } },
    });

    if (!project) {
      throw new NotFoundException('존재하지 않는 프로젝트입니다.');
    }
    return project;
  }

  async create(userId: string, dto: CreateProjectDto) {
    const { name, color } = dto;
    const project = this.projectRepository.create({
      name,
      color,
      user: { id: userId },
    });

    return await this.projectRepository.save(project);
  }

  async update(userId: string, projectId: string, dto: UpdateProjectDto) {
    const project = await this.findOne(userId, projectId);

    this.projectRepository.merge(project, dto);

    return await this.projectRepository.save(project);
  }

  async remove(userId: string, projectId: string) {
    const project = await this.findOne(userId, projectId);
    return await this.projectRepository.remove(project);
  }
}
