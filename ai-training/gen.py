import sys,random,pickle
from multiprocessing import Pool
def f(a):
    import data; random.seed(a[0]); data.R.seed(a[0]); return [data.sample() for _ in range(a[1])]
if __name__=='__main__':
    n=int(sys.argv[1]); 
    with Pool(2) as p: r=sum(p.map(f,[(i+int(sys.argv[3]),n//8) for i in range(8)]),[])
    pickle.dump(r,open(sys.argv[2],'wb')); print(len(r))
