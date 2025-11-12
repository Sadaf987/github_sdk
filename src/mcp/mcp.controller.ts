import { Controller, Post, Get, Body, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { AttendanceService } from '../services/attendance.service';
import { GithubService } from '../services/github.service';

@Controller()
export class McpController {
  private readonly attendanceService: AttendanceService;
  private readonly githubService: GithubService;

  constructor() {
    // Initialize services manually since dependency injection might not be working
    this.attendanceService = new AttendanceService();
    this.githubService = new GithubService();
    console.log('Loading tools...');
    console.log('✓ mark_attendance loaded');
    console.log('✓ commit_changes loaded');
    console.log('✓ get_repo_info loaded');
    console.log('✓ create_branch loaded');
    console.log('✓ list_branches loaded');
    console.log('✓ get_file_contents loaded');
    console.log('✓ list_commits loaded');
  }

  @Post('/mcp')
  async handleMcpRequest(@Body() body: any, @Res() res: Response) {
    console.log('📥 MCP Request:', JSON.stringify(body, null, 2));
    const { method, params, id } = body;

    // MCP Protocol: Initialize method (required)
    if (method === 'initialize') {
      return res.json({
        jsonrpc: '2.0',
        result: {
          protocolVersion: '2024-11-05',
          capabilities: {
            tools: {},
            resources: {},
          },
          serverInfo: {
            name: 'school-attendance-mcp',
            version: '1.0.0',
          },
        },
        id,
      });
    }

    if (method === 'tools/list') {
      return res.json({
        jsonrpc: '2.0',
        result: {
          tools: [
            {
              name: 'mark_attendance',
              description: 'Mark attendance for a student with date and status (present/absent/late)',
              inputSchema: {
                type: 'object',
                properties: {
                  studentId: { type: 'string', description: 'Student ID' },
                  date: { type: 'string', description: 'Date in YYYY-MM-DD format' },
                  status: { type: 'string', description: 'Attendance status: present, absent, or late' },
                },
                required: ['studentId', 'date', 'status'],
              },
            },
            {
              name: 'commit_changes',
              description: 'Commit files to a GitHub repository',
              inputSchema: {
                type: 'object',
                properties: {
                  repoOwner: { type: 'string', description: 'GitHub repository owner/username' },
                  repoName: { type: 'string', description: 'Repository name' },
                  branchName: { type: 'string', description: 'Branch name (e.g., main, master)' },
                  commitMessage: { type: 'string', description: 'Commit message' },
                  filesToCommit: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        path: { type: 'string' },
                        content: { type: 'string' },
                      },
                    },
                    description: 'Array of files to commit',
                  },
                },
                required: ['repoOwner', 'repoName', 'branchName', 'commitMessage', 'filesToCommit'],
              },
            },
            {
              name: 'get_repo_info',
              description: 'Get information about a GitHub repository (name, owner, default branch, stars, forks, etc.)',
              inputSchema: {
                type: 'object',
                properties: {
                  repoOwner: { type: 'string', description: 'GitHub repository owner/username' },
                  repoName: { type: 'string', description: 'Repository name' },
                },
                required: ['repoOwner', 'repoName'],
              },
            },
            {
              name: 'create_branch',
              description: 'Create a new branch in a GitHub repository from an existing branch',
              inputSchema: {
                type: 'object',
                properties: {
                  repoOwner: { type: 'string', description: 'GitHub repository owner/username' },
                  repoName: { type: 'string', description: 'Repository name' },
                  branchName: { type: 'string', description: 'Name of the new branch to create' },
                  baseBranch: { type: 'string', description: 'Base branch to create from (default: main)' },
                },
                required: ['repoOwner', 'repoName', 'branchName'],
              },
            },
            {
              name: 'list_branches',
              description: 'List all branches in a GitHub repository',
              inputSchema: {
                type: 'object',
                properties: {
                  repoOwner: { type: 'string', description: 'GitHub repository owner/username' },
                  repoName: { type: 'string', description: 'Repository name' },
                },
                required: ['repoOwner', 'repoName'],
              },
            },
            {
              name: 'get_file_contents',
              description: 'Get the contents of a file from a GitHub repository',
              inputSchema: {
                type: 'object',
                properties: {
                  repoOwner: { type: 'string', description: 'GitHub repository owner/username' },
                  repoName: { type: 'string', description: 'Repository name' },
                  filePath: { type: 'string', description: 'Path to the file in the repository' },
                  branch: { type: 'string', description: 'Branch name (optional, defaults to default branch)' },
                },
                required: ['repoOwner', 'repoName', 'filePath'],
              },
            },
            {
              name: 'list_commits',
              description: 'List recent commits in a GitHub repository',
              inputSchema: {
                type: 'object',
                properties: {
                  repoOwner: { type: 'string', description: 'GitHub repository owner/username' },
                  repoName: { type: 'string', description: 'Repository name' },
                  branch: { type: 'string', description: 'Branch name (optional, defaults to default branch)' },
                  perPage: { type: 'number', description: 'Number of commits to return (default: 10, max: 100)' },
                },
                required: ['repoOwner', 'repoName'],
              },
            },
          ],
        },
        id,
      });
    }

    if (method === 'resources/list' || method === 'list_mcp_resources') {
      return res.json({
        jsonrpc: '2.0',
        result: {
          resources: [],
        },
        id,
      });
    }

    // Handle codex-specific tool discovery methods
    if (method === 'list_mcp_tools' || method === 'tools/list_mcp' || method === 'codex.list_mcp_tools') {
      return res.json({
        jsonrpc: '2.0',
        result: {
          tools: [
            'mark_attendance',
            'commit_changes',
            'get_repo_info',
            'create_branch',
            'list_branches',
            'get_file_contents',
            'list_commits',
          ],
        },
        id,
      });
    }

    // Handle codex resource discovery (return empty, we only have tools)
    if (method === 'codex.list_mcp_resources' || method === 'list_mcp_resources') {
      return res.json({
        jsonrpc: '2.0',
        result: {
          resources: [],
        },
        id,
      });
    }

    // Call the tool based on the method
    if (method === 'tools/call') {
      const { name, arguments: toolArguments } = params;
      
      try {
        let result;
        
        switch (name) {
          case 'mark_attendance':
            result = await this.attendanceService.markAttendance(toolArguments);
            break;
          case 'commit_changes':
            result = await this.githubService.commitChanges(toolArguments);
            break;
          case 'get_repo_info':
            result = await this.githubService.getRepoInfo(toolArguments);
            break;
          case 'create_branch':
            result = await this.githubService.createBranch(toolArguments);
            break;
          case 'list_branches':
            result = await this.githubService.listBranches(toolArguments);
            break;
          case 'get_file_contents':
            result = await this.githubService.getFileContents(toolArguments);
            break;
          case 'list_commits':
            result = await this.githubService.listCommits(toolArguments);
            break;
          default:
            return res.json({
              jsonrpc: '2.0',
              error: { code: -32601, message: 'Method not found' },
              id,
            });
        }
        
        return res.json({ jsonrpc: '2.0', result, id });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return res.json({
          jsonrpc: '2.0',
          error: { code: -32000, message },
          id,
        });
      }
    }

    return res.json({
      jsonrpc: '2.0',
      error: { code: -32601, message: 'Method not found' },
      id,
    });
  }

  @Get('/mcp/status')
  getStatus() {
    return {
      status: 'OK',
      tools: [
        'mark_attendance',
        'commit_changes',
        'get_repo_info',
        'create_branch',
        'list_branches',
        'get_file_contents',
        'list_commits',
      ],
    };
  }

  @Get('/list_mcp_tools')
  listMcpTools() {
    console.log('📥 GET /list_mcp_tools requested');
    return {
      tools: [
        {
          name: 'mark_attendance',
          description: 'Mark attendance for a student with date and status',
        },
        {
          name: 'commit_changes',
          description: 'Commit files to a GitHub repository',
        },
        {
          name: 'get_repo_info',
          description: 'Get information about a GitHub repository',
        },
        {
          name: 'create_branch',
          description: 'Create a new branch in a GitHub repository',
        },
        {
          name: 'list_branches',
          description: 'List all branches in a GitHub repository',
        },
        {
          name: 'get_file_contents',
          description: 'Get the contents of a file from a GitHub repository',
        },
        {
          name: 'list_commits',
          description: 'List recent commits in a GitHub repository',
        },
      ],
    };
  }

  @Get('/mcp/tools')
  getMcpTools() {
    console.log('📥 GET /mcp/tools requested');
    return {
      jsonrpc: '2.0',
      result: {
        tools: [
          {
            name: 'mark_attendance',
            description: 'Mark attendance for a student with date and status (present/absent/late)',
          },
          {
            name: 'commit_changes',
            description: 'Commit files to a GitHub repository',
          },
          {
            name: 'get_repo_info',
            description: 'Get information about a GitHub repository',
          },
          {
            name: 'create_branch',
            description: 'Create a new branch in a GitHub repository',
          },
          {
            name: 'list_branches',
            description: 'List all branches in a GitHub repository',
          },
          {
            name: 'get_file_contents',
            description: 'Get the contents of a file from a GitHub repository',
          },
          {
            name: 'list_commits',
            description: 'List recent commits in a GitHub repository',
          },
        ],
      },
    };
  }
}

