import subprocess
# hoeveel commits tussen main en origin/claude branch, en bestaat er iets nieuws op claude-branch na 831baa6?
print(subprocess.run(['git','log','--oneline','main..origin/claude/kind-darwin-i1j937'],capture_output=True,text=True).stdout)
print('---')
print(subprocess.run(['git','log','--oneline','831baa6..634ca65'],capture_output=True,text=True).stdout)