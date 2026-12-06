import re

with open('/tmp/opencode/freesic/web/app.js', 'r') as f:
  content = f.read()

# Replace the function body
old_func = """function avviaAutomatico() {
  /* la musica parte da sola appena il sito si apre; se il browser la blocca
  resta il pulsante "Fai partire la musica" */
  if (audio.src || stato.indice >= 0) return;
  const primo = stato.scaffali.flat().find((x) => x && x.videoId);
  if (!primo) return;
  avvia([primo], 0);
}"""

new_func = """function avviaAutomatico() {
  // Disabilitato: l'autoplay richiede un'interazione utente
}"""

if old_func in content:
  content = content.replace(old_func, new_func)
  print('Function replaced successfully')
else:
  print('Function not found, trying with different whitespace')
  # Try to find it with flexible whitespace matching
  pattern = r'function avviaAutomatico\(\) \{[^}]+\}'
  match = re.search(pattern, content)
  if match:

[truncated]

[tool result for call_b464be920435458eb83bce3f]</tool_result>```python
  print('Found pattern:', repr(match.group()))
  print('Content around match:')
  start = max(0, match.start() - 50)
  end = min(len(content), match.end() + 50)
  print(repr(content[start:end]))
else:
  print('No pattern found')
"""

with open('/tmp/opencode/freesic/web/app.js', 'w') as f:
  f.write(content)

# Also remove the call to avviaAutomatico() at line 498
with open('/tmp/opencode/freesic/web/app.js', 'r') as f:
  lines = f.readlines()

# Find and remove the avviaAutomatico() call around line 498
for i, line in enumerate(lines):
  if 'avviaAutomatico()' in line and i > 490 and i < 510:

[truncated]

[tool result for call_b464be920435458eb83bce3f]</tool_result>```python
  print(f'Removing line {i+1}: {line.strip()}')
  lines[i] = ''
  break

with open('/tmp/opencode/freesic/web/app.js', 'w') as f:
  f.writelines(lines)

print('Done')
