import { Request, Response } from 'express';
import { dataStore } from '../models/store';
import { handleSync } from '../services/syncService';
import { SyncRequest } from '../types';

export function postSync(req: Request, res: Response): void {
  const body = req.body as SyncRequest;

  if (!body.studentId || !body.deviceId || !Array.isArray(body.events)) {
    res.status(400).json({ error: 'Invalid sync payload' });
    return;
  }

  const response = handleSync(body);
  res.json(response);
}

export function getState(req: Request, res: Response): void {
  const studentId = String(req.params.studentId);
  const state = dataStore.getStudent(studentId);
  res.json(state);
}
