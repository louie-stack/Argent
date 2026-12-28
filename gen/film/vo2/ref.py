import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M='C:/Users/Graph/Desktop/Buildstitch/Film/vo5/'; k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
a,sr=k.create("Good things are usually simple once somebody takes the time to explain them properly. So let me show you how this one works, step by step, and by the end you will know enough to try it yourself.",voice='am_liam',speed=.95,lang='en-us'); sf.write('ref_liam.wav',a,sr); print(len(a)/sr)
