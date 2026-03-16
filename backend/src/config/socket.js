let _io = null;

export function setIO(io) {
  _io = io;
}

export function getIO() {
  if (!_io) throw new Error("Socket.io not initialized");
  return _io;
}