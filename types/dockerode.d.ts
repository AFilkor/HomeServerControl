declare module "dockerode" {
  type DockerOptions = {
    socketPath?: string;
  };

  type ContainerListItem = {
    Id: string;
    Names?: string[];
    Image?: string;
    State?: string;
    Status?: string;
    Ports?: Array<{
      PrivatePort: number;
      PublicPort?: number;
      Type?: string;
    }>;
  };

  type ContainerInspect = {
    Name?: string;
    Created?: string;
    Config?: {
      Cmd?: string[];
    };
    State?: {
      Status?: string;
      StartedAt?: string;
      Health?: {
        Status?: string;
      };
    };
  };

  type DockerVersion = {
    Version?: string;
  };

  type PruneImagesResult = {
    SpaceReclaimed?: number;
    ImagesDeleted?: Array<Record<string, unknown>>;
  };

  type DockerContainer = {
    inspect(): Promise<ContainerInspect>;
    logs(options: {
      stdout: boolean;
      stderr: boolean;
      follow: boolean;
      tail: number;
      timestamps: boolean;
    }): Promise<Buffer>;
    start(): Promise<void>;
    stop(): Promise<void>;
    restart(): Promise<void>;
  };

  export default class Docker {
    constructor(options?: DockerOptions);
    version(): Promise<DockerVersion>;
    listContainers(options: { all: boolean }): Promise<ContainerListItem[]>;
    getContainer(id: string): DockerContainer;
    pruneImages(): Promise<PruneImagesResult>;
  }
}
