/* Several hands for one loop. share(n, step, ^(int from,int to){..}) has pieces of `step` out of 0..n done on this thread and on those that wait in serve() (quick.js: SI.quick.hire), and returns when all is done.
   Pieces may be done in any order and at the same time: so a piece writes only what is its own and reads nothing another one writes; then the result is the same with any number of hands, also with none.
   Whoever is free takes the next piece, so a thread that sleeps holds up nobody but its own piece. A piece should be worth some 0.1 ms: waking the others costs about 0.02. Inside a piece share() simply runs the loop.
   The pieces are given out from the first to the last: so one may wait for something that an earlier one does (kernel.c: sweep). What is written as bytes is best reached through a pointer of the piece's own. */
#ifndef THREADS_H
#define THREADS_H
typedef void(^Work)(int from,int to);
void share(int n,int step,Work work);
int hands(void);
#endif
