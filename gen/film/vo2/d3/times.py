import json
W=json.load(open('words.json'));L=json.load(open('len.json'));g={'diff1':.6,'diff2':.783,'hour1':.5,'native1':.75,'machine1':.5,'machine2':.567,'machine3':.85};t=1.6
for k in ['diff1','diff2','hour1','native1','machine1','machine2','machine3','diff3']:
    print(k,round(t,2),' '.join(f'{x[2]}@{t+x[0]:.2f}' for x in W[k]));t+=L[k]+g.get(k,0)
print('end',t)
