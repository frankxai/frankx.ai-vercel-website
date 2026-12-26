# Studio renders for /orchestrator-lab. Blender 5.3 as a Python module (pip install bpy), Cycles on CPU.
# One pass per light: pass=base, then 0 to 6 for each fork. Stack them with `screen`.
#   python orchestrator-lab-forks.py w=2400 h=1350 s=48 sx=-.165 sy=.035 pass=base o=wide-base.png pts=wide.json
#   python orchestrator-lab-forks.py w=1080 h=1188 s=48 view=tall pass=base o=tall-base.png pts=tall.json
import bpy,math,sys,json
from mathutils import Vector
A=dict(a.split('=') for a in sys.argv[1:])
W,H,S=int(A.get('w',1600)),int(A.get('h',900)),int(A.get('s',48)); out=A.get('o','t.png'); view=A.get('view','wide')
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; C=bpy.context.collection
def mat(n,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,b
def noise_rough(m,b,scale,lo,hi,stretch=(1,1,1)):
    nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch; n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=8; r=nt.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=lo; r.inputs['To Max'].default_value=hi
    nt.links.new(t.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],n.inputs['Vector']); nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Roughness']); return n
steel,sb=mat('steel',Base_Color=(.62,.63,.66,1),Metallic=1,Roughness=.16,Anisotropic=.55); noise_rough(steel,sb,9,.10,.24,(60,60,1))
gold,gb=mat('gold',Base_Color=(1.0,.62,.22,1),Metallic=1,Roughness=.14,Anisotropic=.4); noise_rough(gold,gb,9,.09,.2,(60,60,1))
lac,lb=mat('lacquer',Base_Color=(.006,.006,.007,1),Metallic=0,Roughness=.22,Coat_Weight=1,Coat_Roughness=.03); noise_rough(lac,lb,3,.2,.34)
flo,fb=mat('floor',Base_Color=(.0045,.0045,.005,1),Roughness=.38,Metallic=0); noise_rough(flo,fb,1.4,.28,.5)
def rrect(w,d,r,n=6):
    p=[]
    for cx,cy,a0 in ((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        for i in range(n+1):
            a=math.radians(a0+90*i/n); p.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return p
def fork(x,L,m,s=1.0,gap=.23,w=.115,d=.21,stem=.62,y=0,rot=0):
    # sweep a rounded bar along a U
    prof=rrect(w,d,.022); path=[]; R=gap/2+w/2
    z0=stem+R
    for i in range(24): path.append((-R,z0+L*(1-i/23),1,0))
    for i in range(1,24):
        a=math.pi+math.pi*i/24; path.append((R*math.cos(a),z0+R*math.sin(a),None,a))
    for i in range(24): path.append((R,z0+L*i/23,-1,0))
    vs=[];fs=[];n=len(prof)
    for px,pz,k,a in path:
        nx,nz=(1,0) if k==1 else (-1,0) if k==-1 else (-math.cos(a),-math.sin(a))
        for u,v in prof: vs.append((px+nx*u,v,pz+nz*u))
    for i in range(len(path)-1):
        for j in range(n): a=i*n+j;b=i*n+(j+1)%n; fs.append((a,b,b+n,a+n))
    fs.append(tuple(range(n))[::-1]); fs.append(tuple((len(path)-1)*n+j for j in range(n)))
    me=bpy.data.meshes.new('f'); me.from_pydata(vs,[],fs); me.update()
    for p in me.polygons: p.use_smooth=len(p.vertices)==4
    o=bpy.data.objects.new('fork',me); C.objects.link(o); o.data.materials.append(m)
    b=o.modifiers.new('b','BEVEL'); b.width=.008; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=1.0
    # stem: lathe
    pts=[(.0,-.3),(.055,-.3),(.055,.04),(.05,.12),(.05,stem*.62),(.072,stem*.8),(.1,stem*.93),(.085,stem+.03),(0,stem+.03)]
    sv=[];sf=[];N=40
    for r,z in pts:
        for i in range(N): a=2*math.pi*i/N; sv.append((r*math.cos(a),r*math.sin(a),z))
    for k in range(len(pts)-1):
        for i in range(N): sf.append((k*N+i,k*N+(i+1)%N,(k+1)*N+(i+1)%N,(k+1)*N+i))
    ms=bpy.data.meshes.new('s'); ms.from_pydata(sv,[],sf); ms.update(); [setattr(p,'use_smooth',True) for p in ms.polygons]
    so=bpy.data.objects.new('stem',ms); C.objects.link(so); so.data.materials.append(m); sd=so.modifiers.new('s','SUBSURF'); sd.levels=sd.render_levels=2
    # collar
    bpy.ops.mesh.primitive_cylinder_add(radius=.12,depth=.05,vertices=64); c=bpy.context.object; c.data.materials.append(gold if m is steel else m); bv=c.modifiers.new('b','BEVEL'); bv.width=.012; bv.segments=3; [setattr(p,'use_smooth',len(p.vertices)==4) for p in c.data.polygons]; c.location=(0,0,.025)
    e=bpy.data.objects.new('e',None); C.objects.link(e)
    for q in (o,so,c): q.parent=e
    e.location=(x,y,0); e.rotation_euler=(0,0,rot); e.scale=(s,)*3; return e
def box(w,d,h,loc,m,bev=.05):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.dimensions=(w,d,h); bpy.ops.object.transform_apply(scale=True); o.location=loc; b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5; o.data.materials.append(m); [setattr(p,'use_smooth',True) for p in o.data.polygons]; n=o.modifiers.new('n','WEIGHTED_NORMAL'); return o
L=[1.5,1.78,2.08,2.4,2.76,3.14]; X=[-3.1+i*.9 for i in range(6)]; ROT=float(A.get('rot',-.5)); GX=3.15
E=[fork(x,l,steel,rot=ROT) for x,l in zip(X,L)]
E.append(fork(GX,3.5,gold,1.1,rot=ROT))
box(5.7,1.2,.5,(X[0]+2.25,0,-.25),lac); box(1.3,1.2,.5,(GX,0,-.25),lac)
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,-.52)); bpy.context.object.data.materials.append(flo)
# studio
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.004,.004,.005,1); wd.node_tree.nodes['Background'].inputs[1].default_value=1
def area(loc,tgt,sx,sy,e,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=col; o=bpy.data.objects.new('a',l); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
P=A.get('pass','base')
def link(l,objs):
    c=bpy.data.collections.new('ll'); [c.objects.link(o) for o in objs]; l.light_linking.receiver_collection=c
if P in('base','beauty'):
    k=1 if P=='beauty' else .22
    area((-7,-3.2,4.5),(0,0,2),.8,8,520*k,(.95,.97,1)); area((8,1.2,4.4),(1,0,2),1,7,460*k,(1,.74,.45)); area((0,6.5,5.2),(0,0,1.8),10,.6,520*k*1.6,(.82,.9,1)); area((-1,-8,7.5),(0,0,1),5,.35,150*k,(1,.97,.92))
else:
    i=int(P); e=E[i]; wd.node_tree.nodes['Background'].inputs[1].default_value=0
    x=e.location.x; objs=list(e.children)+[o for o in C.objects if o.name.startswith(('Cube','Plane'))]
    warm=(1,.78,.46) if i==6 else (.86,.93,1)
    for l in (area((x-5,-3.4,4.2),(x,0,2),.9,8,620,warm),area((x+5.5,.8,4.2),(x,0,2),1.1,7,460,(1,.72,.4)),area((x,5.5,5),(x,0,2),3,.7,420,warm),area((x-.4,-6,.7),(x,0,.2),1.2,.4,60,warm)): link(l,list(e.children))
    link(area((x,3.2,4.6),(x,-.6,-.2),1.1,.5,130,warm),[o for o in C.objects if o.name.startswith(('Cube','Plane'))])
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); C.objects.link(co); sc.camera=co
V=dict(wide=((1.2,-15.5,1.9),(-.15,0,1.95),40,0),close=((.4,-5.2,2.3),(2.6,0,1.75),70,0),tall=((1.6,-15,1.9),(.05,0,1.75),58,0),flat=((-1.2,-13.5,1.9),(.2,0,1.6),56,0))[view]
co.location=V[0]; co.rotation_euler=(Vector(V[1])-Vector(V[0])).to_track_quat('-Z','Y').to_euler(); cam.lens=V[2]; cam.dof.use_dof=True; cam.dof.focus_distance=(Vector((3.3 if view!='flat' else 0,0,2))-Vector(V[0])).length; cam.dof.aperture_fstop=float(A.get('f',1.4)); cam.shift_x=float(A.get('sx',0)); cam.shift_y=float(A.get('sy',0))
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=S; cy.use_denoising=True; cy.max_bounces=10; cy.sample_clamp_indirect=6; cy.use_adaptive_sampling=True
sc.render.resolution_x,sc.render.resolution_y=W,H; sc.render.resolution_percentage=100; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=float(A.get('ev',.2)); sc.render.filepath='//'+out; sc.render.image_settings.file_format='PNG'; sc.render.filepath=__import__('os').path.abspath(out)
from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update()
if A.get('pts'): json.dump([[ [round(v,4) for v in wv(sc,co,Vector(p))[:2]] for p in ((e.location.x,-.6,-.5),(e.location.x,0,.62+(L+[3.5*1.1])[i]+.35),(e.location.x,0,.7))] for i,e in enumerate(E)],open(A['pts'],'w'))
bpy.ops.render.render(write_still=True)
