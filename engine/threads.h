/* Several hands for one loop. share(n, step, ^(int from,int to){..}) has pieces of `step` out of 0..n done on this thread and on those that wait in serve() (quick.js: SI.quick.hire), and returns when all is done.
   Pieces may be done in any order and at the same time: so a piece writes only what is its own and reads nothing another one writes; then the result is the same with any number of hands, also with none.
   Whoever is free takes the next piece, so a thread that sleeps holds up nobody but its own piece. A piece should be worth some 0.1 ms: waking the others costs about 0.02. Inside a piece share() simply runs the loop.
   What is written as bytes is best reached through a pointer of the piece's own. */
#ifndef THREADS_H
#define THREADS_H
typedef void(^Work)(int from,int to);
void share(int n,int step,Work work);
int hands(void);
/* Work where a piece needs others before it: n strips of m pieces each. Piece j of strip k is done after piece j-1, and only once may(k,j) says that enough of the earlier strips is done (done[k]: how many pieces of strip k are). may() asks only earlier strips,
   and what it allowed once it allows for ever. Whoever is free takes the first strip that can go on. done: room for 2n+1 numbers. Never wait for another thread in a loop of your own: on a full computer it may have been put aside. */
typedef int(^May)(int k,int j);typedef void(^Piece)(int k,int j);
void strips(int n,int m,_Atomic int*done,May may,Piece piece);
#endif
