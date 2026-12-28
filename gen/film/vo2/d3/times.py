import json
W=json.load(open('words.json'));L=json.load(open('len.json'));g={'diff1': 0.55, 'diff2': 0.7, 'hour1': 0.588, 'native1': 0.788, 'machine1': 0.588, 'machine2': 0.686, 'machine3': 0.7};t=1.4
for k in ['diff1','diff2','hour1','native1','machine1','machine2','machine3','diff3']:
    print(k,round(t,2),' '.join(f'{x[2]}@{t+x[0]:.2f}' for x in W[k]));t+=L[k]+g.get(k,0)
print('end',t)
