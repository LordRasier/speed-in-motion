import importlib.util, pathlib, math
path=pathlib.Path(__file__).resolve().parents[2]/'tools/blender/combined/motion.py'
assert path.exists(),'No combined motion curves'
spec=importlib.util.spec_from_file_location('motion',path)
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
cues={1,2,3,4,6,8,10,11,13,14,15,16}
for hz in [30,60]:
    allv=m.record(hz,cues)
    baseline=m.record(hz,set())
    for t in [0,4]:
        st=allv[hz*t]
        assert all(abs(st[i]-baseline[hz*t][i])<1e-7 for i in cues)
    for i in cues:
        one=m.record(hz,{i})
        excluded=m.record(hz,cues-{i})
        assert max(abs(s[i]-ref[i]) for s,ref in zip(one,baseline))>.001,i
        for f,(a,b,c,d) in enumerate(zip(allv,one,excluded,baseline)):
            assert abs(b[i]-a[i])<1e-7 and abs(c[i]-d[i])<1e-7
            assert a['s']==b['s']==c['s']==d['s']
            if i==15:assert abs(a[i])<=4.50001
    assert abs(allv[round(.8*hz)][1]-1.33)<.001
    assert abs(allv[round(3.2*hz)][1]-.88)<.001
    assert 0<allv[round(3.5*hz)][8]<=1.7*2.24
    assert abs(allv[2*hz][10]-9)<.01
    assert abs(allv[2*hz][11]-1.35)<.01
    assert abs(allv[-1]['s']-64)<1e-6 and allv[2*hz]['s']==32
    # Antenna extrema measured in the approved v0.3 comparison.
    assert abs(min(x[3] for x in allv) - (-0.910625885219356)) < .008
    assert abs(max(x[3] for x in allv) - 0.322900281319266) < .008
    print('PASS |',hz,'fps | 12 isolated cues + 12 omission trials | intact travel and recovery')
