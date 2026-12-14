#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <random>
#include <sstream>
#include <string>
#include <vector>
using namespace std;
using byte_t=unsigned char;
extern "C" size_t WebPEncodeRGBA(const uint8_t*,int,int,int,float,uint8_t**);
const int W=4096,H=W/2,N=W*H;
const float K=W/360.f;
enum Climate{water,forest,meadow,pine,snow,dry,sand,lava,amber,ridge};
struct V{
 float r,g,b;
 V operator *(float k)const{return{r*k,g*k,b*k};}
 V operator +(const V&v)const{return{r+v.r,g+v.g,b+v.b};}
};
float sat(float x){return clamp(x,0.f,1.f);}
float ease(float x){return x*x*(3.f-2*x);}
float fade(float a,float b,float x){return ease(sat((x-a)/(b-a)));}
float lerp(float a,float b,float v){return a+v*(b-a);}
V mix(V a,V b,float v){return a*(1-v)+b*v;}
V rgb(int code){return {(float)(code>>16),(float)(code>>8&255),(float)(code&255)};}
float lut[512*512];
float noise(float u,float v){
 int ix=floorf(u),iy=floorf(v);
 float a=ease(u-ix),b=ease(v-iy);
 int X=(ix+1)&511,Y=((iy+1)&511)*512,x=ix&511,y=(iy&511)*512;
 return lerp(lerp(lut[x+y],lut[X+y],a),lerp(lut[x+Y],lut[X+Y],a),b);
}
float fb(float x,float y,float r,int count){
 float a=1,s=0;
 for(int k=0;k<count;k++){
  s+=a*noise(x,y);a*=r;
  float t=x;x=1.6*x-1.2*y+166;y=1.2*t+1.6*y+23;
 }
 return s;
}
int idx(int x,int y){return (x&(W-1))+clamp(y,0,H-1)*W;}
byte_t region[N],cells[N],rgba[N*4];float seaDist[N],elev[N],hue[N],detail[N];
vector<string> ids={""};vector<int> biome={water};
void parse(){
 ifstream in("coast.txt");string s;
 while(getline(in,s)){
  if(s.empty()||s[0]=='#')continue;
  istringstream stream(s);string name,typ;stream>>name>>typ;
  auto it=find(ids.begin(),ids.end(),name);
  int key=it-ids.begin();
  if(it==ids.end()){
   vector<string> eco={"water","forest","meadow","pine","snow","dry","sand","lava","amber","ridge"};
   int t=find(eco.begin(),eco.end(),typ)-eco.begin();
   if(t>=eco.size())abort();
   biome.push_back(t);ids.push_back(name);
  }
  float lon,lat;
  vector<float> u,v;
  while(stream>>lon>>lat){u.push_back((lon+122)*K);v.push_back((90-lat)*K);}
  for(int y=0;y<H;y++){
   vector<float> X;
   for(int i=0,j=u.size()-1;i<u.size();j=i++){
    if((v[i]>y)==(v[j]>y))continue;
    X.push_back(lerp(u[i],u[j],(y-v[i])/(v[j]-v[i])));
   }
   sort(X.begin(),X.end());
   for(int i=0;i<X.size();i+=2)for(int x=ceilf(X[i]);x<X[i+1];x++)region[idx(x,y)]=key;
  }
 }
 ofstream legend("ids.json");legend<<"[";for(int i=0;i<ids.size();i++){if(i)legend<<",";legend<<"\""<<ids[i]<<"\"";}legend<<"]";
}
void outline(){
 for(int i=0;i<N;i++){
  int x=i%W,y=i/W;
  float wx=x+7.9*fb(x/42.f,y/42.f,.59,6),wy=y+7.9*fb(x/42.f+108,y/42.f,.59,6);
  auto z=region[idx(roundf(wx),roundf(wy))];
  float lon=x/K-122,lat=90-y/K;
  if(z&&abs(abs(lat)-24.5f)<4) z=0;
  if(z&&ids[z]=="alabasta"&&lat<-7.4){
   float delta=lon+53+.8*sin(1.05*lat)+.18*noise(.1*x,.1*y);
   if(abs(delta)<.16+.72*fade(-11,-17,lat))z=0;
  }
  cells[i]=z;
 }
 for(int i=0;i<N;i++){
  int x=i%W,y=i/W;
  bool t=cells[i]>0;
  seaDist[i]=(t!=(cells[idx(x+1,y)]>0)||t!=(cells[idx(x-1,y)]>0)||t!=(cells[idx(x,y+1)]>0)||t!=(cells[idx(x,y-1)]>0))?.5:1024;
 }
 for(int dir:{1,-1})for(int j=0;j<H;j++){
  int y=dir==1?j:H-1-j;
  float scale=max(.34f,sinf((y+.5f)*M_PI/H)),diag=sqrtf(1+scale*scale);
  for(int k=0;k<W+96;k++){
   int x=dir>0?k:W-1-k,o=idx(x,y);
   seaDist[o]=min({seaDist[o],seaDist[idx(x-dir,y)]+scale,seaDist[idx(x,y-dir)]+1,seaDist[idx(x-1,y-dir)]+diag,seaDist[idx(x+1,y-dir)]+diag});
  }
 }
}
void heights(){
 for(int i=0;i<N;i++){
  float d=seaDist[i];
  if(!cells[i]&&d>42)continue;
  float x=i%W,y=i/W;
  float m=fb(x*.019,y*.019,.58,6);
  hue[i]=fb((x+654)*.023,y*.023,.56,5);
  detail[i]=fb(x*.16,y*.16,.61,4);
  if(!cells[i])continue;
  float u=x/29+.42*m,v=y/31+.38*hue[i];
  float mass=fade(1,46,d+6*hue[i]);
  float n=1-abs(noise(u,v));
  float ribs=n*n*(.72f+.52f*(1-abs(noise(u*2.12,v*2.12))))+.17f*fb(u*3,v*3,.53,4);
  int t=biome[cells[i]];
  float rocks=t==sand?.39:t==forest?.68:t==meadow?.56:1.f;
  float cliff=fade(0,1,m+.48);
  float height=mass*(4.5f+14*rocks*ribs)+1.9f*m+detail[i]*.7;
  elev[i]=fade(.2f,5.f,d)*(1.4f+height+cliff*3);
 }
}
void shade(){
 for(int i=0;i<N;i++){
  int x=i%W,y=i/W,t=biome[cells[i]];
  float d=seaDist[i],n=detail[i],p=hue[i],a=1;
  if(!t&&d>40)continue;
  V c;
  if(!t){
   float r=d+n*1.8+p*3.3;
   c=mix(rgb(0x019ba8),rgb(0x42e3ce),fade(19,2,r));
   c=c*(.95+.15*n+.1*p);
   a=fade(33,2,r)*.91;
   float foam=sat(1.58-d*.73+.78*n)+.50*fade(1.15,0,abs(d-5-p*2.8-n))+.23*fade(1.0,0,abs(d-11+3*n-p*3));
   c=mix(c,rgb(0xe8fffb),sat(foam));a=max(a,sat(foam));
  }else{
   float h=elev[i];
   float sx=(elev[idx(x+1,y)]-elev[idx(x-1,y)])*.5f;
   float sy=(elev[idx(x,y+1)]-elev[idx(x,y-1)])*.5f;
   float light=(.77f+.57f*sx+.68f*sy)/sqrtf(1+sx*sx+sy*sy);
   float cover=sat(.49+.36*p-.25*n-.033*(h-8));
   V base=mix(rgb(0x258355),rgb(0xa9c454),cover),stone=rgb(0xab916d),top=rgb(0xebe0bc);
   if(t==forest)base=mix(rgb(0x126446),rgb(0x91c641),cover);
   if(t==pine)base=mix(rgb(0x1d5a50),rgb(0x9aab55),cover);
   if(t==dry)base=mix(rgb(0x926436),rgb(0xd7b760),cover);
   if(t==amber)base=mix(rgb(0x954a2e),rgb(0xf3ab46),cover);
   if(t==sand){base=mix(rgb(0xcb6a2d),rgb(0xffda7e),.25+.62*cover);stone=rgb(0xbd5828);}
   if(t==ridge){
    float v=fade(-.87,.83,p+n*.15);
    base=mix(rgb(0x91352a),rgb(0xec9355),v);
    stone=rgb(0xbe5c36);
    top=rgb(0xfdb271);
   }
   if(t==lava){
    base=mix(rgb(0x402838),rgb(0x815043),cover);
    stone=rgb(0x5e3941);
    if(abs(p+.12*n)<.067)base=rgb(0xf85e1a);
   }
   if(t==snow){base=mix(rgb(0x81a5c2),rgb(0xecf7fb),cover);stone=rgb(0x7e889f);top=rgb(0xf7fdff);}
   c=mix(base,stone,fade(8,17,h+n+2.4*p));
   c=mix(c,top,fade(t==snow?6:16,t==snow?12:23,h+2.5*n));
   float beach=fade(4.6-2*p,0,d+.8*n);
   if(t==ridge)beach*=.52;
   c=mix(c,rgb(t==snow?0xf1faff:0xffde9a),beach);
   float shadow=0;
   for(int j=1;j<=19;j+=2)shadow=max(shadow,(elev[idx(x-j,y-j)]-h-.63f*j)/(j+5));
   c=c*(.67+.49*light+.11*n)+rgb(0x172538)*sat(.53-light);
   c=mix(c,rgb(0x1d2237),sat(shadow*.76)*.84);
   if(d<1.2)c=c*.77;
  }
  rgba[4*i]=clamp(int(c.r),0,255);rgba[4*i+1]=clamp(int(c.g),0,255);rgba[4*i+2]=clamp(int(c.b),0,255);rgba[4*i+3]=sat(a)*255;
 }
}
int main(){
 mt19937 rng(762623);for(float &v:lut)v=uniform_real_distribution<float>{-1,1}(rng);
 parse();outline();heights();shade();
 byte_t *out;size_t size=WebPEncodeRGBA(rgba,W,H,4*W,91,&out);
 ofstream("coast.webp",ios::binary).write((char*)out,size);
 ofstream keys("keys.pgm",ios::binary);keys<<"P5\n"<<W/4<<" "<<H/4<<"\n255\n";
 for(int y=2;y<H;y+=4)for(int x=2;x<W;x+=4)keys.put(cells[idx(x,y)]);
}
