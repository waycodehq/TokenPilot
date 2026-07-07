export class LocalJsonMemory {
  async search(query: string): Promise<any[]> {
    return []
  }

  async write(item: any): Promise<void> {}

  async list(): Promise<any[]> {
    return []
  }

  async delete(id: string): Promise<void> {}
}
