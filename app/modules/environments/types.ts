export interface Environment {
  id: string;
  name: string;
}

export interface CreateEnvironmentReq {
  name: string;
}

export interface UpdateEnvironmentReq {
  name?: string;
}
