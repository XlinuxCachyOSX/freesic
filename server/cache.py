"""Cache TTL in memoria con politica LRU, dimensione massima e scadenza."""
from collections import OrderedDict
import threading
import time


class TTLCache:
    def __init__(self, ttl=300.0, maxsize=512):
        self.ttl = ttl
        self.maxsize = maxsize
        self._dati = OrderedDict()
        self._lock = threading.Lock()

    def get(self, chiave):
        with self._lock:
            voce = self._dati.get(chiave)
            if voce is None:
                return None
            scade, valore = voce
            if scade < time.time():
                self._dati.pop(chiave, None)
                return None
            self._dati.move_to_end(chiave)
            return valore

    def set(self, chiave, valore):
        with self._lock:
            ora = time.time()
            if chiave in self._dati:
                self._dati.move_to_end(chiave)
            elif len(self._dati) >= self.maxsize:
                scadute = [k for k, (s, _) in self._dati.items() if s < ora]
                for k in scadute:
                    self._dati.pop(k, None)
                while len(self._dati) >= self.maxsize:
                    self._dati.popitem(last=False)
            self._dati[chiave] = (ora + self.ttl, valore)

    def clear(self):
        with self._lock:
            self._dati.clear()
