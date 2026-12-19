---
title: "Before the Kubernetes iceberg: everything we need to understand to get here"
publicationDate: 2026-12-19
summary: "From npm run dev to a cluster: processes, servers, virtual machines, containers, replicas and load balancing. The problems Kubernetes tries to solve, before creating our first Pod."
tags: ["kubernetes", "docker", "devops", "ckad"]
syndication:
  publisher: "Medium"
translationSlug: "antes-del-iceberg-de-kubernetes"
---

I graduated from university years ago. When you start out in tech, you realise how broad it is: analysts, developers, architects, security, infrastructure, consultants for specific technologies… There are far too many areas.

![A character standing on a roundabout with roads leading to frontend, backend, cloud and DevOps, networking, cybersecurity, data, AI and other areas of tech](../images/kubernetes-iceberg/career-paths-en.png)

Networking always caught my attention. My best grades at university were in Systems and Network Administration, from capturing TCP/IP packets with Wireshark to building networks in Cisco Packet Tracer.

Over time I became interested in the DevOps philosophy and, around the time Kubernetes was all the rage, I started studying it on and off.

Today you could say that Kubernetes has become practically an industry standard among companies that run containers in production.

My goal now is to prepare for the CKAD exam. Will I make it? Will I give up halfway? We'll find out together.

I'll be writing articles to push myself a little harder to stay consistent, where I'll share the things I find curious and how my preparation for the certification is going.

## Let's start from the beginning

Kubernetes is madness. There is literally a concept called the Kubernetes iceberg, which captures quite well the number of concepts and technologies behind it.

And as if that weren't enough, it's an ecosystem in constant evolution. New APIs appear, others stop evolving and some components end up disappearing, as we've seen with the [retirement of Ingress NGINX](https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/) and the transition to Gateway API.

The interesting part is that staying up to date isn't only a technical matter, but also an economic one. For example, on AWS, running a Kubernetes cluster on a version outside the standard support period can multiply its management cost by six: [$0.60 per cluster per hour in extended support versus $0.10 in standard support](https://aws.amazon.com/eks/pricing/).

In other words, you don't just have to learn Kubernetes, you also have to keep up with how it evolves.

As software developers, we're used to running commands like `npm run dev` or `gradle bootRun` to start our applications locally.

But when we do this, do we really understand what's happening on our computer?

We're so used to running a command, opening the browser and seeing our application work that we rarely stop to think about everything happening underneath.

- What is a process?
- Who gives it memory and CPU time?
- What does it mean for an application to be listening on a port?
- How does it communicate with other applications?
- What happens if the process terminates unexpectedly?
- Can we run several instances of the same application?

It may seem like we're drifting away from Kubernetes, but this is exactly where we start to understand the problems Kubernetes tries to solve.

## Our application is just a process

When we run our application, regardless of the programming language or framework we use, what we end up with is one or more processes running on our operating system.

![What happens when you run npm run dev or gradle bootRun: the operating system creates a process, the application opens a server on localhost and the browser connects to that port](../images/kubernetes-iceberg/local-command-en.png)

These processes have an identifier (PID), consume RAM, use CPU time and can communicate over the network.

In fact, we can check it ourselves. If we have an application listening on port 8080, on macOS or Linux we can run the following command:

```bash
lsof -iTCP:8080 -sTCP:LISTEN -nP
```

This tells us which process is listening on that port. If you want to know what each open port means and who can reach it, I cover it in [who can get in through your computer's ports?](/en/blog/what-is-your-computer-listening-to/).

We can also use the `top` command to see the processes running on our computer and the resources they're consuming.

Something I find interesting is that, no matter how complex our application is, from the operating system's point of view we're still talking about processes, memory, CPU, files and network communication.

So far, nothing particularly complicated. We have our computer, an operating system and an application running on top of it.

## What if we want other people to use our application?

Let's imagine we've built a task management application and want to share it with our friends.

Until now we accessed it through `http://localhost:8080`.

However, if we send that address to a friend, it obviously won't work. Their `localhost` refers to their own computer, not ours.

We could configure our application to listen on `0.0.0.0:8080` instead of only on `127.0.0.1:8080`.

We need to be careful with this. Configuring our application to listen on `0.0.0.0:8080` means it will accept connections on every IPv4 network interface of our machine.

On a home network, we'll usually be behind a router that uses NAT and has a firewall. However, if we do the same on a server with a public IP address and no proper firewall rules, we could be exposing our application directly to the Internet.

As developers, we not only need to understand how to make our application reachable, but also from where and for whom we want it to be reachable.

Of course, we're not going to leave our personal computer on 24 hours a day so our friends can use our application either.

We need another machine, one that is always available, connected to a network and ready to run our application.

This is where the concept of a server comes in.

## Our application on a server

Something that may seem obvious, but that I think is worth internalising, is that a server is, in this context, just another computer.

It can be a physical machine, a virtual machine rented on AWS or even an old computer we have at home.

In essence, we're still doing exactly what we did on our personal computer: running processes on an operating system.

We could rent a virtual machine, connect over SSH, install Java, copy our JAR file and run our application:

```bash
java -jar my-application.jar
```

We'd configure the network, the necessary permissions and, if we want to offer a public service, our domain and HTTPS, among other things.

Our application is now deployed.

We've just become system administrators without even noticing!

However, some questions start to come up:

- Who starts the application when the server reboots?
- What happens if the process terminates unexpectedly?
- Where do we store the logs?
- How do we deploy a new version?
- How do we manage environment variables?
- What happens if we want to run several applications on that same server?

For many of these problems there are traditional tools such as systemd, web servers, reverse proxies and automation scripts.

And we could perfectly well build a production infrastructure with these tools, without needing containers or Kubernetes.

But let's make things a little more complicated.

## It works on my machine

Probably one of the most famous phrases in the history of software development. Let's imagine our application is built with Java 21, but the server we want to deploy it to has Java 17.

On top of that, we have another application that needs Java 17 and a third one that requires a specific version of Node.js. Each application has its own dependencies, configuration and requirements.

We can install different versions of these runtimes and manage their configuration independently. It isn't impossible, but as the number of applications grows, so does the complexity of maintaining that server.

And we're not only talking about the production server. We have our local environment, the development environment, the testing environment, the staging environment and finally production.

- How do we make sure our application behaves the same way in all of them?
- What if we could package our application together with everything it needs to run?
- And what if we could also isolate it from the rest of the applications?

## Virtual machines

One way to achieve this isolation is through virtualisation. Thanks to a hypervisor (don't ask what it is, that's a whole other article), we can run several virtual machines on a single physical machine.

Each of these virtual machines has its own virtualised resources and its own operating system, including its own kernel.

We could have a physical machine running:

- A virtual machine with Ubuntu and Java 21.
- Another virtual machine with Debian and Java 17.
- Another virtual machine with Windows.
- Another virtual machine dedicated to our database.

Each virtual machine has its own environment, regardless of what's happening in the others.

This gives us a significant level of isolation and lets us make better use of a physical machine's resources.

However, we're running complete operating systems.

If we want to run ten small applications, do we really need ten independent operating systems?

Isn't there a way to isolate the processes directly?

## Containers

And this is where concepts I find especially interesting start to appear.

A container isn't a small virtual machine, even though it may feel that way when we start studying Docker.

In essence, a container runs one or more processes in an isolated environment.

Unlike virtual machines, Linux containers share the kernel of the operating system that runs them.

But how is it possible for several processes to share the same kernel and, at the same time, have independent environments?

Linux has mechanisms that make this possible. Two of the most important concepts are namespaces and cgroups.

Namespaces isolate a process's view of certain system resources.

For example, a process can have its own process ID space, its own network interfaces or its own view of the file system.

Cgroups, on the other hand, control and account for the resource usage of groups of processes, such as memory and CPU.

To simplify quite a bit:

- Namespaces determine which resources a process can see.
- Cgroups control how much of certain resources it can use.

By combining these mechanisms with other operating system features, we can run applications in isolated environments without booting a complete operating system for each one.

And the interesting part is that we're still talking about what we started this article with: processes running on an operating system.

## So, what is Docker?

Docker gives us tools to build, distribute and run applications using containers, without having to manage all those low-level mechanisms by hand.

Here two concepts appear that I consider fundamental: image and container.

An **image** contains our application, its runtime, its dependencies, the files it needs and the configuration to start it.

A **container** is an instance of that image that we can create and run.

If we come from object-oriented programming, we can use an analogy: an image would be something like a class, and a container would be an instance of that class.

It isn't an exact equivalence, but it can help us understand the difference.

We can build an image of our application and create several containers from it.

Our application no longer depends so much on how the server we want to run it on is configured, because much of its runtime environment comes packaged inside the image itself.

We can also store these images in a container registry, such as Docker Hub or Amazon ECR, to distribute them across different machines.

This changes quite a lot about how we deploy software.

Instead of manually preparing each server to run our application, we can distribute an image and run containers from it in compatible environments.

## Back to our localhost

Before, we ran our application with:

```bash
gradle bootRun
```

Now, assuming we've built an image of our application, we could run it with:

```bash
docker run -p 127.0.0.1:8080:8080 my-application:1.0
```

There's an interesting detail in this command.

Why do we have to specify port 8080 twice?

Because, with Docker's usual network configuration, our container has its own network environment (I explain it in the [Docker networking](/en/pills/docker/redes/) pill).

The first port belongs to our machine and the second one to the container.

We're telling Docker to forward connections received on port 8080 of our machine's loopback interface to port 8080 of the container.

This way, assuming our application listens on an interface reachable inside the container, we can still access it from our browser at `http://localhost:8080`.

From the user's point of view, apparently nothing has changed.

However, our application is now running inside an isolated environment.

And that lets us do interesting things.

We could run three containers of our application, all listening internally on port 8080, but publishing different ports on our machine:

```bash
docker run -d -p 127.0.0.1:8081:8080 my-application:1.0
docker run -d -p 127.0.0.1:8082:8080 my-application:1.0
docker run -d -p 127.0.0.1:8083:8080 my-application:1.0
```

We have three instances of our application running in isolation from the same image.

Almost without noticing, we've just introduced another important concept: replicas.

## What if our application starts to succeed?

Let's go back to our task management application.

At first we were the only users. Then our friends started using it and, for some reason, our application became popular.

We went from ten users to thousands.

Our application starts receiving more requests, consuming more memory and using more CPU.

At this point, we have two possible ways to increase our capacity.

### Vertical scaling (scale up)

It consists of increasing the resources of the machine where our application runs.

If we have a server with 4 GB of RAM and 2 virtual CPUs, we could move to one with 16 GB of RAM and 8 virtual CPUs.

We still have one machine, but now it's more powerful.

### Horizontal scaling (scale out)

Instead of only increasing a machine's resources, we can run more instances of our application to spread the work among them, even across several machines.

Instead of a single instance handling every request, we could have three, five or ten.

Of course, our application must be ready to work this way. If we store user sessions or important information only in each instance's memory, for example, we can run into problems (sticky sessions).

But let's assume our application is designed so that its instances are interchangeable.

We now have three containers running exactly the same application.

How do our users know which one to connect to?

## The load balancer

It wouldn't make much sense to tell our users to use different URLs depending on how busy each instance of our application is.

We need a common entry point.

This is where the concept of a load balancer comes in.

Users send their requests to a single address and the load balancer distributes the traffic among the available instances of our application.

In a simplified way, we'd have something like this:

- User 1 → Load balancer → Instance 1.
- User 2 → Load balancer → Instance 2.
- User 3 → Load balancer → Instance 3.

This way, we can spread the load across several instances without our users needing to know the infrastructure behind it.

In addition, if the load balancer is configured to check the health of our applications, it can stop sending traffic to an instance that isn't working properly.

We now have containers, replicas and load balancing.

But there's still a fairly important problem left.

## What happens if our server goes down?

So far we could have three, five or even ten containers running on the same machine.

However, all those instances depend on the same server.

What happens if that machine stops working?

It doesn't matter if we have a hundred containers running on it. If we lose the server, we lose all those containers.

We have a single point of failure (SPOF).

To reduce this dependency, we could spread our applications across several machines.

Let's imagine we have three servers:

- Server A: runs three containers.
- Server B: runs three containers.
- Server C: runs three containers.

If one of the servers goes down, we still have instances of our application running on the other two.

As long as the rest of the components are available and we have enough capacity, our users could keep using the application.

But now we have to manage three machines instead of one.

And things start to get interesting.

## The complexity of managing containers

Let's imagine for a moment that we work at a company with dozens of applications, hundreds of containers and multiple servers.

We have frontend applications, APIs, microservices, background jobs, databases and messaging systems.

On top of that, each application has its own CPU, memory, configuration and communication requirements.

- Who decides which server each container runs on?
- Who checks whether there are enough resources available?
- What happens if a container stops working?
- What if one of the servers disappears?
- Who creates the necessary containers on the remaining servers?
- How do we deploy a new version of an application without interrupting the service?
- How do we handle communication between applications if containers can move between machines and change IP address?

We could write scripts and use different automation tools to solve each of these problems.

But as our infrastructure grows, managing all of this by hand becomes increasingly complicated.

What if there were a tool we could simply tell what we want our application infrastructure to look like, and it took care of keeping it in that state?

## Welcome to Kubernetes

After this whole journey, I think we're in a much better position to understand what Kubernetes is and, above all, why it exists.

Kubernetes is an open-source platform for orchestrating containerised applications.

I find the word orchestration especially fitting.

Let's imagine an orchestra in which each musician represents one of our components. Each one knows how to play their instrument, but we need to coordinate them all so they work as a whole.

Kubernetes doesn't develop our application, doesn't run its business logic and doesn't build its images either.

What it does is coordinate the execution of our containerised applications across a set of machines.

Among other things, it gives us mechanisms to:

- Distribute workloads across different servers.
- Maintain the number of replicas we've requested.
- Recover workloads from certain failures.
- Manage access and communication between applications.
- Roll out new versions progressively.
- Manage the resource needs of our applications.
- Scale applications through manual or automatic mechanisms.

Of course, Kubernetes doesn't automatically make our application scalable, secure or highly available. We still have to design it and configure our infrastructure correctly.

But it gives us a set of abstractions and mechanisms that help us manage all this complexity.

## Desired state

If I had to keep a single concept to start understanding Kubernetes, it would probably be this one: desired state.

Until now we were used to running commands to perform specific actions:

- Start this container.
- Stop this process.
- Create another instance.
- Delete this container.

With Kubernetes we can work declaratively.

Instead of constantly specifying the actions we want to perform, we describe the result we want to achieve.

For example:

> I want three replicas of my application, using the image `my-application:1.0`.

Kubernetes has mechanisms that observe the actual state of the system and work to bring it closer to the state we've defined.

Let's imagine the following situations:

| Desired state | Current state | What Kubernetes does |
| --- | --- | --- |
| 3 replicas | 3 replicas | Nothing needs to be done. |
| 3 replicas | 2 replicas | If we've lost an instance managed by a Deployment, Kubernetes will try to restore the requested number of replicas by creating a replacement. |
| 3 replicas | 4 replicas | Kubernetes will adjust the number of replicas until it reaches the desired state. |

This continuous process of comparing the current state with the desired state and acting to bring them together is known as **reconciliation**.

We're not talking about an action that only happens when we deploy our application, but about a mechanism that keeps running for as long as Kubernetes manages our workloads.

Personally, I think understanding this philosophy makes learning the rest of Kubernetes much easier.

## A first look at the Kubernetes architecture

So far we've talked about servers, applications, containers and replicas. Kubernetes introduces a set of concepts to represent and manage these elements.

Let's get familiar with some of them, although we won't go into depth yet.

- **Cluster**: the set of machines and components that make up our Kubernetes environment.
- **Node**: a physical or virtual machine that is part of the cluster and can run our workloads if it's configured to do so.
- **Control Plane**: the set of components responsible for managing the cluster, making decisions and coordinating how it works. Here we'll find concepts such as the API Server, the Scheduler, the Controllers and etcd.
- **Pod**: the smallest deployable unit in Kubernetes. A Pod contains one or more containers that share certain resources, including their network environment. Kubernetes doesn't schedule individual containers onto nodes directly; it schedules Pods.
- **Deployment**: lets us define how we want to deploy and maintain our applications, including the number of replicas and the container image we want to use.
- **Service**: Pods can disappear, be replaced and change IP address. A Service gives us a stable access point to a set of Pods, without needing to know each one's IP address.

If we think about it carefully, many of these concepts are related to problems we've already seen throughout this article.

They aren't just new names we have to memorise to pass a certification.

## Do we need Kubernetes for everything?

Absolutely not.

I think it's important to mention this before finishing.

If we have a small application that runs perfectly well on a server with Docker Compose, introducing Kubernetes may not add enough value to justify its complexity.

Kubernetes also introduces new problems: cluster maintenance, version management, security, observability, networking, storage and operating costs.

Using a more complex technology doesn't necessarily mean we're building a better architecture.

An important part of working in tech is precisely understanding what problems we have and choosing the right tools to solve them.

And for that, we first have to understand the problems.

## Conclusions

We started this article running a simple `npm run dev` or `gradle bootRun` on our computer and ended up talking about applications distributed across multiple servers.

Along the way we've covered processes, operating systems, networking, virtual machines, containers, scaling, load balancing and availability.

![The article's journey, from npm run dev to orchestration, ends at the tip of the Kubernetes iceberg; below the water lie Pods, Deployments, Services, Ingress, Gateway API, Helm, Operators and more](../images/kubernetes-iceberg/iceberg-en.png)

And that's exactly what I find so interesting about the world of Kubernetes.

When you start pulling the thread, you realise that behind every abstraction there's a huge number of concepts related to other areas of computing.

In a way, Kubernetes brings together many of the things we studied at university and that, at the time, we probably weren't able to connect with each other.

My intention with this series of articles isn't just to learn how to write YAML files or memorise `kubectl` commands to pass the CKAD.

I want to understand what happens when I run those commands, what problems the resources I'm creating solve, and what's going on underneath all those abstractions.

In the next article we'll start digging into the Kubernetes architecture.

What really happens when we ask Kubernetes to run an application? Who receives that request? Who decides which machine it runs on? Who finally starts the container?

We haven't even created our first Pod and we already have a ton of things to learn.

Now the iceberg really begins :)

## Sources

- Kubernetes: [Overview](https://kubernetes.io/docs/concepts/overview/) and [Controllers](https://kubernetes.io/docs/concepts/architecture/controller/) (desired state and control loops).
- Kubernetes Blog: [Ingress NGINX Retirement: What You Need to Know](https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/).
- AWS: [Amazon EKS Pricing](https://aws.amazon.com/eks/pricing/) and [the Kubernetes version lifecycle on Amazon EKS](https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html).
- Linux man-pages: [namespaces(7)](https://man7.org/linux/man-pages/man7/namespaces.7.html) and [cgroups(7)](https://man7.org/linux/man-pages/man7/cgroups.7.html).
- Docker: [Port publishing and mapping](https://docs.docker.com/engine/network/port-publishing/).
- Linux Foundation: [Certified Kubernetes Application Developer (CKAD)](https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/).
